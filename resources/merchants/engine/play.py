"""Play Caravan v4 against the bots in the browser. Bart asked on 2026-12-06: "Can I please play it against other bots?
and can you deal me the cards online?"

The rules and the bots are polosim's (already tested). You take one seat, and the bots play their turns between
yours. Run from this folder:
  python3 play.py [--port 8765]
then open http://localhost:8765. Everything stays on this machine. The card pictures come from ~/BartsMedia; a card
without a picture yet is drawn as a plain coloured card."""
import argparse
import json
import random
import re
import time
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

try:
    import build                # Pillow + numpy: only on a dev machine; the web server reads boarddata.json
except ImportError:
    build = None
import polosim
from polosim import ANIMAL, EDGES, INCOME, PASS, PRODUCERS, REGIONS, SELL, STACK, STUCK, VALUE, Game, Team
from places import RIVER, ROADS, SEA, TOWNS

# Card picture numbers from specs/2026-12-06-caravan-v4-card-art.md
NAMES = {'you': 'You', 'han': 'Han builder', 'traveller': 'Traveller', 'eco': 'Trader', 'warlord': 'Warlord',
         'balanced': 'All-rounder'}
COLOUR = {'you': '#dc2626', 'han': '#7c3aed', 'traveller': '#facc15', 'eco': '#06b6d4', 'warlord': '#111827',
          'balanced': '#f97316'}           # not white: white is a city nobody owns (Bart, 2026-12-06)
SPECIAL_NAME = {'knight': 'Knight', 'fortify': 'Fortify', 'pass_mountains': 'Free passage: mountains',
                'pass_steppe': 'Free passage: steppe', 'pass_desert': 'Free passage: desert', 'thief': 'Thief',
                'saboteur': 'Saboteur'}
HUMAN_COLOURS = ['#dc2626', '#2563eb', '#db2777', '#0d9488', '#92400e', '#65a30d']   # red, blue, pink, teal, brown, lime
# Bart 2026-12-07: a player picks a merchant (ava/<i>.webp, cut from avatars/sheet.webp) and plays in the colour of their
# clothes. Same list as AVA in public/merchants/index.html (test_merchants checks).
# Bart's palette 2026-12-07: crimson feather boy, ivory laugher, turquoise noblewoman, forest steppe man, golden headwrap,
# dusty pink elder, burnt orange jade boy, royal purple spy, chestnut archer, sky donkey rider, royal blue lender, charcoal ninja
AVATARS = ['#c43c39', '#e8dcc2', '#269e9b', '#386b43', '#e9bc35', '#d58ca8', '#df792d', '#79459c', '#89593d', '#8ebedc', '#3056a6', '#303034']
XY = build.town_xy() if build else {k: tuple(v) for k, v in polosim.baked()['xy'].items()}


def road_lines() -> dict:
    """(from, to, 'land' or 'water') -> the drawn line of that road, in board pixels, both ways (river downstream)."""
    out = {}
    for edges, cls, kind, px in ((ROADS, 'road', 'land', False), (SEA, 'sea', 'water', True), (RIVER, 'river', 'water', False)):
        for (a, b, _), (_, line) in zip(edges, build.links(edges, XY, cls, pixels=px)):
            out[a, b, kind] = line
            if edges is not RIVER:
                out[b, a, kind] = line[::-1]
    return out


LINES = road_lines() if build else {(a, b, k): line for a, b, k, line in polosim.baked()['lines']}


class Nope(Exception):
    """A move the rules do not allow; the message is shown to the player."""


def name(town: str) -> str:
    return TOWNS[town][0]


def cargo_text(cargo: Counter) -> str:
    return ', '.join(f'{n} {g}' for g, n in sorted(cargo.items()))


def cards_text(cards: dict) -> str:
    return ' and '.join(f'{n} {a}' + ('s' if n > 1 else '') for a, n in sorted(cards.items()))


ACTIONS = 2                      # Bart 12-09 (test): actions a turn in a new game; see Game.act_left
ACTS = ('goods', 'sell', 'buycard', 'special', 'bank', 'offer', 'claim', 'fortify', 'thief', 'sabotage', 'clear')
PLAY_ANY_TIME = ('thief', 'pass', 'sabotage', 'clear', 'claim', 'fortify')   # special cards, also before the draws are done
BANK = 4          # cards the bank takes for 1 card of your choice (Bart 12-09: going far costs more; was 3)
BOARD = 3         # 2: Kashan folded into Isfahan; 3: every close pair folded (Bart, 2026-12-07)
TRADE_SECS, TRADE_BONUSES = 20, 3   # an offer adds 20 s to the clock, at most 3 times a turn (Bart 12-07)
FOLDED = {'kashan': 'isfahan', 'saveh': 'hamadan', 'sivas': 'kayseri', 'erzurum': 'trebizond',
          'durazzo': 'ragusa'}   # towns taken off the board: a game saved before moves what it had there


def fold(v):
    """A saved value with every folded town renamed (exact container types only: Counter, dict, list, tuple, set)."""
    if isinstance(v, str):
        return FOLDED.get(v, v)
    if type(v) is Counter:
        c = Counter()
        for k, n in v.items():
            c[fold(k)] += n
        return c
    if type(v) is dict:               # two towns become one: Counters add up, otherwise the kept town's own value wins
        out = {}
        for k, x in v.items():
            fk, fx = fold(k), fold(x)
            if fk in out and type(fx) is Counter and type(out[fk]) is Counter:
                fx = out[fk] + fx
            elif fk in out and k in FOLDED:
                continue
            out[fk] = fx
        return out
    if type(v) in (list, tuple, set, frozenset):
        return type(v)(fold(x) for x in v)
    return v


class Table(Game):
    """One game: polosim's Game with human seats (persona 'you') and a log in words. Bart, 2026-12-07: children play
    together in class, each on a laptop; bots fill the empty seats."""

    def __init__(self, seats: list, seed: int, secs: int = 0):
        """seats: [{'kind': 'bot', 'persona': 'han'} or {'kind': 'human', 'name': 'Anna'}]; the order gets shuffled.
        secs: seconds a player gets for a turn (0: no timer)."""
        self.board = BOARD
        self.turn_secs, self.deadline, self.last_human = secs, None, 0
        self.deal_offer, self.deal_n = None, 0
        self.rewards, self.events, self.trail = 0, [], []
        self.turn_on = self.moved = self.auto_end = self.gave_up = False
        self.fortified = self.rewarding = False
        self.draws_left, self.rnd, self.cur, self.over, self.seat_i = 0, 0, 0, False, 0
        rng = random.Random(seed)
        order = [dict(x) for x in seats]
        rng.shuffle(order)
        self.meta = order
        self.humans = {i for i, x in enumerate(order) if x['kind'] == 'human'}
        free = iter(HUMAN_COLOURS)
        self.avas = [x.get('ava') for x in order]
        self.colours = [AVATARS[x['ava']] if x.get('ava') is not None else COLOUR[x['persona']] if x['kind'] == 'bot'
                        else next(free) for x in order]
        opt = polosim.options([])
        opt.actions = ACTIONS
        super().__init__(['you' if x['kind'] == 'human' else x['persona'] for x in order], rng, opt)
        self.run()

    def __setstate__(self, d: dict):
        if d.get('board', 1) < BOARD:             # a game saved on the old board (a caravan or goal at Kashan)
            d = {k: fold(v) for k, v in d.items()}
            for t in d['teams']:
                t.__dict__.update({k: fold(v) for k, v in t.__dict__.items()})
            b = d.get('block')                    # the saboteur on a road that is gone: the tile goes back
            if b and not (len(b) == 2 and any(e[0] in b for e in EDGES.get(min(b), []))):
                d['block'] = None
            d['board'] = BOARD
        d.setdefault('avas', [None] * len(d['teams']))   # a game from before the merchants: castles stand in
        # Bart 12-07: "the ninja is black and should be black". A game saved on an older merchant list kept that list's colours:
        # put each merchant back on one that exists and play in the colour of their clothes.
        d['avas'] = [None if a is None else a % len(AVATARS) for a in d['avas']]
        d['colours'] = [c if a is None else AVATARS[a] for a, c in zip(d['avas'], d['colours'])]
        if getattr(d.get('opt'), 'cap', 0):      # Bart 12-07: no limit on capitals any more, old games included
            d['opt'].cap = 0
        self.__dict__.update(d)

    @property
    def you(self) -> Team:
        """The seat being served: the one whose turn it is, or the one a page is drawn for."""
        return self.teams[self.seat_i]

    def label(self, t) -> str:
        if self.meta[t.i]['kind'] == 'human':
            return self.meta[t.i]['name'] + ('' if t.i in self.humans else ' (bot)')
        return NAMES[t.persona]

    # hooks into polosim -------------------------------------------------------------------------------------------
    def start_venice(self):
        self.say(f'New game: {len(self.teams)} teams, {self.opt.rounds} rounds. Everyone starts in Venice.')
        super().start_venice()

    def deal_obj(self, t: Team) -> list:
        new = super().deal_obj(t)
        for o in new:                 # the card shows to its owner only (seen())
            self.step('dealt', t, town=o[0], card=o[0], cargo=dict(o[1]), pay=polosim.obj_pay(o, self.opt.far))
        return new

    def reward(self, t: Team, n: int):
        if t.persona == 'you':
            self.rewards += n
            return
        self.rewarding = True
        super().reward(t, n)
        self.rewarding = False

    def enter(self, t: Team, to: str) -> int:
        frm, paid = t.town, getattr(self, 'paid', None)
        tax = super().enter(t, to)
        self.trail.append((to, tax))
        if paid:
            land, n, by_pass = paid
            kind = 'water' if land == 'water' else 'land'
            line = LINES.get((frm, to, kind)) or []
            self.step('travel', t, frm=frm, to=to, land=land, animal=ANIMAL[land], n=n,
                      card=PASS[land] if by_pass else ANIMAL[land], by_pass=by_pass, tax=tax, owner=self.owner.get(to),
                      line=[[round(x, 1), round(y, 1)] for x, y in line[::3] + line[-1:]])
        self.paid = None
        return tax

    def ways(self, t: Team, land: str, n: int) -> list:
        """How t can pay a road: 'free' (its pass lies on the board), else 'cards' and/or 'pass'. Bart 2026-12-07: the map
        rings, the travel card and the move itself use this one rule, so no screen shows a cost the player cannot pay."""
        if land in t.free:
            return ['free']
        return [w for w, ok in (('cards', t.hand[ANIMAL[land]] >= n), ('pass', land in PASS and t.spec[PASS[land]] > 0)) if ok]

    def pay(self, t: Team, land: str, n: int, use: str = None) -> bool:
        before, free = (t.spec[PASS[land]] if land in PASS else 0), land in t.free
        ok = super().pay(t, land, n, use)
        spent = land in PASS and t.spec[PASS[land]] < before
        self.paid = (land, 0 if free else n, spent or free) if ok else None   # n 0: a free road, the pass was spent earlier
        return ok

    def income(self, t: Team) -> list:
        got = super().income(t)
        for town, a in got:                   # a capital's card is no secret: everyone sees it
            self.step('draw', t, card=a, row=False, gift=town)
        return got

    def blind(self, t: Team):
        c = super().blind(t)
        if c:
            self.step('draw', t, card=c, row=False)
        return c

    def pick_one(self, t: Team):
        hand, row = Counter(t.hand), Counter(self.row)
        super().pick_one(t)
        got = list((t.hand - hand).elements())
        if got:
            from_row = Counter(self.row) != row
            self.step('draw', t, card=got[0] if from_row else None, row=from_row)

    def buy_card(self, t: Team, animal: str) -> bool:
        ok = super().buy_card(t, animal)
        if ok:
            self.step('buycard', t, card=animal, price=STUCK)
        return ok

    def take_town(self, t: Team, town: str):
        prev = self.owner.get(town)
        super().take_town(t, town)
        self.step('claim', t, town=town, card='knight', prev=prev)     # prev: the player it was taken from

    def deliver(self, t: Team) -> bool:
        n0, coins = len(self.steps_()), t.coins
        dest, cargo = self.ready(t) or (None, None)
        ok = super().deliver(t)
        if ok:
            self.step('deliver', t, town=dest, card=dest, cargo=dict(cargo), pay=t.coins - coins)
            steps = self.steps_()
            if n0 < len(steps) - 1:                       # show the delivery before the reward cards it brought
                ids = [x['id'] for x in steps[n0:]]
                steps.insert(n0, steps.pop())
                for x, i in zip(steps[n0:], ids):
                    x['id'] = i
        return ok

    def take_special(self, t: Team, card: str):
        super().take_special(t, card)
        self.trail.append(('card', card, self.rewarding))
        self.step('special', t, card=card, reward=self.rewarding, price=0 if self.rewarding else self.opt.knight)

    def buy_goods(self, t: Team) -> int:
        before = Counter(t.carry)
        n = super().buy_goods(t)
        if n:
            self.trail.append(('goods', t.carry - before))
            got = t.carry - before
            self.step('goods', t, town=t.town, goods=dict(got), card=next(iter(got)), **self.market_to(t, got))
        return n

    def market_to(self, t: Team, got) -> dict:
        """Who the goods money went to: the region capital's owner, or nobody (the bank)."""
        o = self.market_owner(t.town)
        return {'owner': o if o not in (None, t.i) else None, 'paid': sum(VALUE[g] * n for g, n in got.items())}

    def robber(self):
        """The robber comes (every opt.robber rounds): who hid where, who lost what."""
        before = {t.i: (t.town, t.st['robbed'], t.st['tax_paid']) for t in self.teams}
        super().robber()
        hits, said = [], []
        for t in self.teams:
            town, robbed, paid = before[t.i]
            who = self.label(t)
            lost, tax = t.st['robbed'] - robbed, t.st['tax_paid'] - paid
            if town in self.owner:
                hits.append({'who': t.i, 'hid': town, 'tax': tax})
                said.append(f'{who} hides in {name(town)}' + (f' (pays {tax} tax)' if tax else ''))
            else:
                hits.append({'who': t.i, 'town': town, 'lost': lost})
                said.append(f'{who} loses {lost} coin{"s" if lost != 1 else ""} in {name(town)}')
        self.say('The robber comes: ' + '; '.join(said) + '.')
        self.step('robber', None, card='bandits', hits=hits)

    # steps: what the page plays back ----------------------------------------------------------------------------
    def steps_(self) -> list:
        return self.__dict__.setdefault('steps', [])

    def step(self, kind: str, t, **data):
        """One thing that happened, with every seat as it was right after it."""
        self.stepn = getattr(self, 'stepn', 0) + 1
        steps = self.steps_()
        steps.append({'id': self.stepn, 'kind': kind, 'who': t.i if t is not None else None, 'round': self.rnd + 1,
                      **data, 'seats': [self.seat(x) for x in self.teams], 'evn': getattr(self, 'evn', 0)})
        del steps[:-300]

    def seat(self, x) -> dict:
        """What a team's seat on the page shows."""
        return {'town': x.town, 'coins': x.coins, 'cards': sum(x.hand.values()), 'spec': dict(+x.spec),
                'carry': dict(+x.carry), 'deliveries': x.deliveries, 'score': self.score(x)[0],
                'owns': sorted(k for k, o in self.owner.items() if o == x.i)}

    # flow -------------------------------------------------------------------------------------------------------
    def say(self, text: str):
        self.events.append(f'R{self.rnd + 1}: {text}')
        self.evn = getattr(self, 'evn', 0) + 1     # events ever said: the page finds the new ones
        del self.events[:-60]

    def pending(self) -> bool:
        if self.rewards and not self.srow:
            self.rewards = 0
        return bool(self.rewards)

    def run(self):
        """Play bots until a player's turn, a choice waits for a player, or the game ends."""
        while not self.over and not self.pending():
            t = self.teams[self.cur]
            if t.i in self.humans:
                self.seat_i = t.i
                if not self.turn_on:
                    self.start_turn()
                    continue
                if self.auto_end:
                    self.end_turn()
                    continue
                break
            self.step('turn', t)
            self.bot_turn(t)
            self.next_seat()
        if not self.over and self.cur in self.humans:
            self.arm()

    # turn timer (Bart, 2026-12-07: "Introduce timers too", a kick timer like colonist's) ------------------------------
    def arm(self):
        """Start the clock of the player whose move it is, once; it also allows for watching the bots' turns before."""
        if getattr(self, 'turn_secs', 0) and self.deadline is None:
            watch = min(60, 1.2 * (getattr(self, 'stepn', 0) - self.last_human))
            self.deadline = time.time() + self.turn_secs + watch

    def timeout(self):
        """Time is up: the turn finishes the quickest way (cards from the stack, reward cards taken, turn ended)."""
        t = self.teams[self.cur]
        if self.over or t.i not in self.humans or not self.deadline or time.time() < self.deadline:
            raise Nope('There is still time.')
        self.seat_i = t.i
        self.say(f"{self.label(t)}'s time ran out.")
        self.finish_choices(t.i)
        if self.turn_on:
            while self.draws_left and (self.stack or self.discard):
                self.draw_card(None)
            self.end_turn()
        self.deadline = None
        self.run()

    def finish_choices(self, i: int):
        """Seat i's open choices made for it: the first reward cards; its trade offer ends."""
        self.deal_offer = None
        while self.rewards and self.srow:
            self.choose_reward(0)
        self.rewards = 0

    def to_bot(self, i: int):
        """A player left: a bot plays the seat from now on (the host decides)."""
        if i not in self.humans:
            raise Nope('A bot plays that seat already.')
        if self.cur == i:
            self.seat_i = i
            self.finish_choices(i)
            if self.turn_on:
                self.turn_on = self.auto_end = False
                self.next_seat()
            self.deadline = None
        self.humans.discard(i)
        self.teams[i].persona = 'balanced'
        self.say(f'A bot plays for {self.label(self.teams[i])} now.')
        self.run()

    # trading cards with the other players, like Catan (Bart, 2026-12-07: "this is trading in catan. Use this system") -
    def deal_open(self, give: dict, want: dict):
        """The player whose turn it is offers cards for cards; bots answer at once, players answer on their screens.
        Bart 12-07 "I really need more time when trading ... too many steps": an offer adds TRADE_SECS to the clock (at most
        TRADE_BONUSES a turn) and the first yes trades at once, no confirm click."""
        give, want = self.cards_of(give), self.cards_of(want)
        t = self.you
        if not give or not want:
            raise Nope('Pick the cards you give and the cards you want.')
        if any(t.hand[a] < n for a, n in give.items()):
            raise Nope('You do not hold those cards.')
        if set(give) & set(want):
            raise Nope('Give and want different cards.')
        self.deal_n += 1
        after = [self.teams[(t.i + k) % len(self.teams)] for k in range(1, len(self.teams))]    # the next seat asked first
        answers = {x.i: ('yes' if self.bot_takes(x, give, want) else 'no') for x in after if x.i not in self.humans}
        self.deal_offer = {'id': self.deal_n, 'from': t.i, 'give': give, 'want': want, 'answers': answers}
        self.say(f'{self.label(t)} offers {cards_text(give)} for {cards_text(want)}.')
        if self.deadline and getattr(self, 'trade_bonus', 0) < TRADE_BONUSES:
            self.deadline += TRADE_SECS
            self.trade_bonus = getattr(self, 'trade_bonus', 0) + 1
        self.deal_settle()

    def deal_settle(self):
        """The first yes trades; when everyone said no the offer ends."""
        o = self.deal_offer
        yes = next((i for i, a in o['answers'].items() if a == 'yes'), None)
        if yes is not None:
            self.deal_confirm(yes)
        elif len(o['answers']) == len(self.teams) - 1:
            self.deal_offer = None
            self.deal_done = {'id': o['id'], 'with': None}
            self.say('Nobody takes the trade.')

    def deal_answer(self, seat: int, yes: bool):
        o = self.deal_offer
        if not o or seat == o['from']:
            raise Nope('There is no offer to answer.')
        if yes and any(self.teams[seat].hand[a] < n for a, n in o['want'].items()):
            raise Nope('You do not hold the cards they want.')
        o['answers'][seat] = 'yes' if yes else 'no'
        self.deal_settle()

    def deal_confirm(self, other: int):
        o = self.deal_offer
        if not self.act_left():           # a yes after the offering player spent their last action
            self.deal_offer = None
            raise Nope('No actions left this turn: the trade is off.')
        t, x = self.teams[o['from']], self.teams[other]      # also when the yes comes from another seat's page
        if any(t.hand[a] < n for a, n in o['give'].items()) or any(x.hand[a] < n for a, n in o['want'].items()):
            self.deal_offer = None
            raise Nope('The cards are not there any more.')
        for a, n in o['give'].items():
            t.hand[a] -= n
            x.hand[a] += n
        for a, n in o['want'].items():
            x.hand[a] -= n
            t.hand[a] += n
        self.deal_offer = None
        self.use_act()                    # the trade is the offering player's action
        self.deal_done = {'id': o['id'], 'with': other}
        self.say(f'{self.label(t)} trades {cards_text(o["give"])} with {self.label(x)} for {cards_text(o["want"])}.')
        self.step('swap', t, other=other, give=o['give'], want=o['want'])

    def bank_swap(self, give: str, get: str):
        """The bank takes 3 cards of one kind for 1 card of your choice (Catan's bank, 3 for 1 with our small hands)."""
        t = self.you
        if give not in STACK or get not in STACK or give == get:
            raise Nope('Pick a card to give and another card to get.')
        if t.hand[give] < BANK:
            raise Nope(f'The bank wants {BANK} {give} cards.')
        pile = next((p for p in (self.stack, self.discard) if get in p), None)
        if pile is None:
            raise Nope(f'No {get} card is left in the stack.')
        pile.remove(get)
        t.hand[give] -= BANK
        self.discard += [give] * BANK
        t.hand[get] += 1
        self.use_act()
        self.say(f'{self.label(t)} gives the bank {BANK} {give} cards for a {get}.')
        self.step('bank', t, give={give: BANK}, card=get)

    @staticmethod
    def cards_of(d) -> dict:
        if not isinstance(d, dict):
            raise Nope('Bad trade.')
        out = {a: int(n) for a, n in d.items() if a in STACK and 0 < int(n) <= 9}
        return out

    def bot_takes(self, x: Team, give: dict, want: dict) -> bool:
        """A bot takes a deal that leaves it at least 1 of every card it pays and gets it as many cards as it pays."""
        return (all(x.hand[a] - n >= 1 for a, n in want.items())
                and sum(give.values()) >= sum(want.values())
                and all(x.hand[a] <= 2 for a in give))

    def start_turn(self):
        self.turn_on, self.moved, self.auto_end, self.gave_up = True, False, False, False
        self.fortified = self.cleared = self.delivered = self.shopped = False
        self.trade_bonus, self.acts = 0, 0
        self.you.free = set()
        self.step('turn', self.you)
        if not self.you.objs:         # a game from before 12-09 could leave a team waiting on a pick that no longer exists
            self.deal_obj(self.you)
        if self.deliver(self.you):
            self.say(f'{self.label(self.you)} delivers in {name(self.you.town)}.')
        for town, a in self.income(self.you):
            self.say(f'{name(town)} gives {self.label(self.you)} a {a} card.')
        self.blind(self.you)                  # 1 card from the stack by itself, then 2 to pick (Bart 2026-12-07)
        self.draws_left = self.opt.draw - 1

    def end_turn(self):
        self.turn_on = self.auto_end = False
        self.deadline, self.deal_offer = None, None
        self.next_seat()

    def next_seat(self):
        self.cur += 1
        if self.cur < len(self.teams):
            return
        self.round_end()
        self.restock()
        self.check()
        self.cur, self.rnd = 0, self.rnd + 1
        if self.rnd == self.opt.rounds:
            self.over = True
            won = [self.label(t) for t in self.winners()]
            self.rnd -= 1
            self.say(f'Game over. Winner: {" and ".join(won)} with {self.score(self.winners()[0])[0]} points.')
            return
        for t in self.teams:
            t.taxed_at = None
        self.step('round', None, n=self.rnd + 1)

    def bot_turn(self, t: Team):
        start, coins, done, owned = t.town, t.coins, t.deliveries, dict(self.owner)
        dropped, bought, hid = t.st['dropped'], t.st['cards_bought'], t.st['hide_moves']
        self.trail = []
        self.turn(t)
        parts = []
        hops = [x for x in self.trail if x[0] in TOWNS]
        if hops:
            tax = sum(x[1] for x in hops)
            parts.append('travels ' + ' > '.join(name(x) for x in [start] + [h[0] for h in hops])
                         + (f' (pays {tax} tax)' if tax else ''))
        if t.st['hide_moves'] > hid:
            parts.append('hides from the robber')
        if t.deliveries > done:
            parts.append('delivers its cargo')
        for x in self.trail:
            if x[0] == 'goods':
                parts.append(f'buys {cargo_text(x[1])}')
            elif x[0] == 'card':
                parts.append(f'gets a {SPECIAL_NAME[x[1]]} card as reward' if x[2] else f'buys a {SPECIAL_NAME[x[1]]} card')
        parts += [f'takes {name(x)}' for x, o in self.owner.items() if owned.get(x) != o and o == t.i]
        if t.st['dropped'] > dropped:
            parts.append('gives up its objective')
        if t.st['cards_bought'] > bought:
            parts.append('buys a transport card')
        self.say(f'{self.label(t)} ' + (', '.join(parts) if parts else 'waits and draws cards')
                 + f'. Coins {coins} > {t.coins}.')
        steps = self.steps_()
        if steps and steps[-1]['who'] == t.i:
            steps[-1]['evn'] = self.evn       # the turn's line shows with its last step, not with the next turn

    # your actions -----------------------------------------------------------------------------------------------
    def act(self, a: dict):
        if self.over:
            raise Nope('The game is over. Start a new one.')
        self.seat_i = self.cur
        kind = a.get('type')
        if kind == 'reward':
            self.choose_reward(int(a['i']))
        elif self.pending():
            raise Nope('Choose your reward card first.')
        elif not self.turn_on:
            raise Nope('It is not your turn.')
        elif kind in ACTS and not self.act_left():
            raise Nope('No actions left this turn: travel on, or end your turn.')
        elif kind == 'draw':
            self.draw_card(a.get('i'))
        elif kind in PLAY_ANY_TIME:       # Bart 12-09: special cards play "any time" in your turn, the draw step too
            self.play_special(kind, a)
        elif self.phase() == 'draw':
            raise Nope(f'Take {self.draws_left} more transport card{"s" if self.draws_left > 1 else ""} first.')
        elif kind == 'offer':
            self.deal_open(a.get('give'), a.get('want'))
        elif kind == 'cancel':
            self.deal_offer = None
        elif kind == 'bank':
            self.bank_swap(a.get('give'), a.get('get'))
        elif kind == 'move':
            self.go(a['to'], a.get('land'), a.get('use'))
        elif kind == 'end':
            self.end_turn()
        elif kind == 'goods':
            self.buy_good(a['good'])
        elif kind == 'sell':
            self.sell_card(a.get('animal'))
        else:
            self.trade(kind, a)
        self.last_human = getattr(self, 'stepn', 0)
        self.run()

    def play_special(self, kind: str, a: dict):
        if kind == 'thief':
            self.rob(int(a['target']))
        elif kind == 'pass':
            self.play_pass(a.get('card'))
        elif kind == 'sabotage':
            self.block_road(a.get('road'))
        elif kind == 'clear':
            self.clear_road()
        else:
            self.trade(kind, a)            # claim, fortify

    def play_pass(self, card):
        """Bart 2026-12-07: click a free passage to play it; its land costs nothing for the rest of the turn and the card
        lies on the board until the turn ends (a road of that land would also spend it by itself)."""
        t = self.you
        land = next((l for l, c in PASS.items() if c == card), None)
        if land is None or not t.spec[card]:
            raise Nope('You have no such free passage card.')
        if land in t.free:
            raise Nope(f'The {land} is free for you already this turn.')
        self.spend_special(t, card)
        t.free.add(land)
        self.say(f'{self.label(t)} plays a free passage: the {land} is free this turn.')
        self.step('pass', t, card=card)

    def rob(self, target: int):
        if not self.you.spec['thief']:
            raise Nope('You have no Thief card.')
        if not 0 <= target < len(self.teams) or target == self.you.i:
            raise Nope('Rob another player.')
        if not sum(self.teams[target].hand.values()):
            raise Nope(f'{self.label(self.teams[target])} has no cards to take.')
        self.thieve(self.you, self.teams[target])

    def thieve(self, t: Team, v: Team | None = None):
        got = super().thieve(t, v)
        if got:
            self.step('thief', t, victim=got[0].i, card=got[1])
            self.say(f'{self.label(t)} plays the Thief and takes a card from {self.label(got[0])}.')
        return got

    def block_road(self, road):
        if not self.you.spec['saboteur']:
            raise Nope('You have no Saboteur card.')
        if not (isinstance(road, list) and len(road) == 2 and road[0] in EDGES and any(e[0] == road[1] for e in EDGES[road[0]])):
            raise Nope('Pick a road between two towns next to each other.')
        if frozenset(road) == self.block:
            raise Nope('The saboteur is on that road already.')
        self.sabotage(self.you, frozenset(road))

    def clear_road(self):
        t = self.you
        if not (self.block and t.town in self.block):
            raise Nope('The saboteur is not on a road from here.')
        if not t.spec['knight']:
            raise Nope('Clearing the road costs a knight card.')
        self.clear(t)
        self.cleared = True             # Bart 2026-12-07: clearing costs the rest of the journey: no travel after it

    def sabotage(self, t: Team, road=None):
        got = super().sabotage(t, road)
        if got:
            a, b = sorted(got)
            self.step('sabotage', t, road=[a, b])
            self.say(f'{self.label(t)} plays the Saboteur: the road {name(a)} to {name(b)} is closed.')
        return got

    def clear(self, t: Team):
        road = super().clear(t)
        if road is None:                  # no action left this turn
            return None
        a, b = sorted(road)
        self.step('clear', t, road=[a, b])
        self.say(f'{self.label(t)} pays a knight and opens the road {name(a)} to {name(b)}.')
        return road

    def seen(self, st: dict) -> dict:
        """A step as this seat may see it: a card drawn from the stack or stolen shows only to the players it concerns."""
        hidden = (st['kind'] == 'draw' and not st.get('row') and not st.get('gift')) or st['kind'] in ('thief', 'dealt')
        if hidden and self.seat_i not in (st['who'], st.get('victim')):
            return {**st, 'card': None, 'town': None, 'cargo': None, 'pay': None}
        return st

    def choose_reward(self, i: int):
        if not self.rewards or not 0 <= i < len(self.srow):
            raise Nope('No reward card to choose.')
        card = self.srow[i]
        self.rewarding = True
        self.take_special(self.you, card)
        self.rewarding = False
        self.rewards -= 1
        self.say(f'{self.label(self.you)} takes a {SPECIAL_NAME[card]} card as reward.')

    def draw_card(self, i):
        if not (self.row or self.stack or self.discard):
            raise Nope('Every transport card is in a hand: there is nothing to take this turn.')
        if not self.draws_left:
            raise Nope('You have taken your cards this turn.')
        if i is None:
            card = self.draw()
            if card is None:
                raise Nope('The stack is empty.')
        else:
            i = int(i)
            if not 0 <= i < len(self.row):
                raise Nope('That card is gone.')
            card = self.row.pop(i)
        self.you.hand[card] += 1
        self.refill()
        self.draws_left -= 1
        self.step('draw', self.you, card=card, row=i is not None)

    def go(self, to: str, land: str = None, use: str = None):
        """land: the road a card chose (a donkey card takes the mountain road even when a boat would be cheaper). use: the
        card that pays it, 'cards' or 'pass' (Bart 2026-12-07: a special card is played and travelled on in one click)."""
        t = self.you
        if use not in (None, 'cards', 'pass'):
            raise Nope('Pay a road with transport cards or a free passage card.')
        if getattr(self, 'cleared', False):
            raise Nope('You cleared the saboteur this turn: travel on next turn.')
        roads = sorted((e for e in EDGES[t.town] if e[0] == to and land in (None, e[1])), key=lambda e: (e[2], e[1] == 'water'))
        if not roads:
            raise Nope(f'No road from {name(t.town)} to {name(to)}.')
        if self.block == frozenset((t.town, to)):
            raise Nope('The saboteur closes that road. A knight card clears it, but then you cannot travel this turn.')
        fits = lambda e: (w := self.ways(t, e[1], e[2])) and (use is None or use in w or w == ['free'])
        road = next((e for e in roads if fits(e)), None)
        if road is None:
            _, land, n = roads[0]
            if use == 'pass':
                raise Nope(f'You hold no free passage card for the {land}.')
            raise Nope(f'This road costs {n} {ANIMAL[land]} card{"s" if n > 1 else ""}; you hold {t.hand[ANIMAL[land]]}.')
        _, land, n = road
        self.pay(t, land, n, use)
        self.trail = []
        tax = self.enter(t, to)
        self.moved = True
        owner = self.owner.get(to)
        self.say(f'{self.label(t)} travels to {name(to)}' + (f' and pays {tax} tax to {self.label(self.teams[owner])}' if tax else '') + '.')
        coins = t.coins
        if getattr(self, 'delivered', False):     # Bart 12-09: one delivery a turn, but "moving should always be allowed"
            if self.ready(t):
                self.say(f'{self.label(t)} has the cargo for {name(to)}: it is delivered at the start of the next turn.')
        elif self.deliver(t):
            self.delivered = True
            self.say(f'{self.label(t)} delivers the cargo in {name(to)} for {t.coins - coins} coins.')

    def buy_good(self, good: str):
        """Only goods your objective still needs (Bart 12-09: "I was able to stuff my baskets full of spices and glass"; a
        fixed basket of 3 could fill with goods a newly dealt card does not want, and then nothing would fit)."""
        t = self.you
        if not self.need_all(t)[good]:
            raise Nope(f'Your objective needs no more {good}.')
        wants = [o for o in t.objs if good in o[1]]
        if wants and all(o[0] == t.town for o in wants):
            raise Nope('Your cargo must come from another town than its goal.')
        if not self.stock[t.town][good]:
            raise Nope(f'{name(t.town)} has no {good} left.')
        if t.coins < VALUE[good]:
            raise Nope(f'{good.capitalize()} costs {VALUE[good]} coins; you have {t.coins}.')
        self.stock[t.town][good] -= 1
        t.carry[good] += 1
        self.use_act()
        self.pay_market(t, VALUE[good])
        self.step('goods', t, town=t.town, goods={good: 1}, card=good, **self.market_to(t, {good: 1}))
        self.say(f'{self.label(t)} buys 1 {good} in {name(t.town)} for {VALUE[good]}.')

    def sell_card(self, animal: str):
        """Any city buys a spare transport card for SELL coins (Bart, 2026-12-06: "how do I trade my cards?")."""
        t = self.you
        if TOWNS[t.town][3] != 'city':
            raise Nope('Only cities buy transport cards.')
        if animal not in STACK or not t.hand[animal]:
            raise Nope(f'You have no {animal} card to sell.')
        self.sell(t, animal)
        self.say(f'{self.label(t)} sells a {animal} card in {name(t.town)} for {SELL} coin.')

    def trade(self, kind: str, a: dict):
        t = self.you
        if kind == 'special':
            self.buy_special(int(a['i']))
        elif kind == 'claim':
            why = self.claim_block()
            if why:
                raise Nope(why)
            self.take_town(t, t.town)
            self.say(f'{self.label(t)} takes {name(t.town)}.')
        elif kind == 'fortify':
            town = a['town']
            if self.fortified:
                raise Nope('You can fortify one capital a turn.')
            if not t.spec['fortify'] or self.owner.get(town) != t.i or town in self.fort:
                raise Nope('You need a Fortify card and an unfortified capital of your own.')
            self.fortified = True
            self.fort.add(town)
            self.spend_special(t, 'fortify')
            self.use_act()
            self.say(f'{self.label(t)} fortifies {name(town)}.')
        elif kind == 'buycard':
            animal = a['animal']
            if animal not in self.missing_cards():
                raise Nope(f'You may buy only a card you miss for a road from {name(t.town)}.')
            if t.coins < STUCK:
                raise Nope(f'A transport card costs {STUCK} coins; you have {t.coins}.')
            if not self.buy_card(t, animal):
                raise Nope(f'No {animal} card is left to buy.')
            self.say(f'{self.label(t)} buys a {a["animal"]} card for {STUCK} coins.')
        elif kind == 'drop':
            stuck = self.stuck_objs()
            if self.gave_up or not stuck:
                raise Nope('You can give up an objective once a turn, and only when you cannot pay for its goods.')
            i = a.get('i')                          # an index into your objectives
            o = t.objs[i] if isinstance(i, int) and 0 <= i < len(t.objs) and t.objs[i] in stuck else stuck[0]
            self.gave_up = True
            t.st['dropped'] += 1
            self.swap_obj(t, o)
            self.say(f'{self.label(t)} gives up the objective for {name(o[0])}.')
        else:
            raise Nope(f'Unknown action {kind}.')

    def buy_special(self, i: int):
        t = self.you
        if TOWNS[t.town][3] != 'city':
            raise Nope('Special cards are sold in cities only.')
        if not 0 <= i < len(self.srow):
            raise Nope('That card is gone.')
        if getattr(self, 'shopped', False):
            raise Nope('One special card a turn.')
        if t.coins < self.opt.knight:
            raise Nope(f'A special card costs {self.opt.knight} coins; you have {t.coins}.')
        self.shopped = True
        self.use_act()
        t.coins -= self.opt.knight
        self.bank_in += self.opt.knight
        card = self.srow[i]
        self.take_special(t, card)
        self.say(f'{self.label(t)} buys a {SPECIAL_NAME[card]} card for {self.opt.knight} coins.')

    def missing_cards(self) -> set:
        """Animals you lack for a road out of your town (a free passage card does not count as lacking)."""
        t = self.you
        return {ANIMAL[land] for _, land, n in EDGES[t.town] if not self.can_pay(t, land, n)}

    def guide(self) -> dict | None:
        """The way to your next stop: the nearest town selling a good you still need, else your goal city."""
        t = self.you
        if not t.objs:
            return None
        sources = self.where_to_buy()
        stops = [(s['town'], g) for g, towns in sources.items() for s in towns]
        stops += [(o[0], 'goal') for o in t.objs if not o[1] - t.carry]           # a cargo complete: its city
        if not stops:
            return None
        to, why = min(stops, key=lambda s: polosim.DIST[t.town][s[0]])
        _, prev = polosim.dijkstra(t.town, block=self.block)
        if to != t.town and to not in prev:     # the saboteur cut the only way
            return None
        legs = polosim.path(prev, t.town, to)
        froms = [t.town] + [x for x, _, _ in legs]
        steps = [{'from': f, 'to': x, 'name': name(x), 'land': land, 'animal': ANIMAL[land], 'n': n}
                 for f, (x, land, n) in zip(froms, legs)]
        line = [[round(x, 1), round(y, 1)] for s in steps
                for x, y in LINES[s['from'], s['to'], 'water' if s['land'] == 'water' else 'land']]
        return {'to': to, 'name': name(to), 'why': why, 'steps': steps, 'line': line}

    def danger(self) -> str | None:
        """What the robber takes from you if this round ends where you are; None when it does not come or you hide."""
        t = self.you
        if not self.robber_round() or t.town in self.owner:
            return None
        n = self.rob_loss(t)
        return f'{n} coin{"s" if n != 1 else ""}' if n else None

    def need_all(self, t: Team) -> Counter:
        """The goods t's objectives still want together (the bag counts once for both)."""
        return sum((o[1] for o in t.objs), Counter()) - t.carry

    def where_to_buy(self, o=None) -> dict:
        """For each good your objectives (or the one given) still need: the towns that have it now, nearest first; never
        the city that wants it."""
        t = self.you
        objs = [o] if o else t.objs
        need = o[1] - t.carry if o else self.need_all(t)
        goals = {g: {x[0] for x in objs if g in x[1]} for g in need}
        return {g: [{'town': x, 'name': name(x), 'stock': self.stock[x][g]}
                    for x in sorted(TOWNS, key=lambda x: polosim.DIST[t.town][x])
                    if self.stock[x][g] and x not in goals[g]] for g in need}

    def stuck_objs(self) -> list:
        """Your objectives whose missing goods you cannot pay for: the ones you may give up."""
        t = self.you
        return [o for o in t.objs if o[1] - t.carry and t.coins < min(VALUE[g] for g in o[1] - t.carry)]

    def claim_block(self):
        """Why you cannot take the town you stand in, or None."""
        t, town = self.you, self.you.town
        if not self.ownable(town):
            return 'Only the 8 capitals can be owned.'
        if self.owner.get(town) == t.i:
            return 'You own it already.'
        if not self.may_claim(t):
            return f'A team owns at most {self.opt.cap} capitals.'
        if t.spec['knight'] < self.needed(town):
            return f'Taking {name(town)} needs {self.needed(town)} knight{"s" if self.needed(town) > 1 else ""}.'
        if not self.act_left():
            return 'No actions left this turn.'
        return None

    # what the page shows ----------------------------------------------------------------------------------------
    def phase(self) -> str:
        if self.draws_left and not (self.row or self.stack or self.discard):
            self.draws_left = 0           # every transport card is in someone's hand: nothing to take
        if self.over:
            return 'over'
        if self.seat_i != self.cur:
            return 'wait'
        if self.rewards and self.srow:
            return 'reward'
        if not self.turn_on:
            return 'wait'
        return 'draw' if self.draws_left else 'act'

    def objective(self, o) -> dict:
        dest, cargo = o
        return {'dest': dest, 'name': name(dest), 'cargo': dict(cargo), 'pay': polosim.obj_pay(o, self.opt.far)}

    def state(self, viewer: int) -> dict:
        """The page of one seat: its own hand, objective and choices; the others' seats as everyone sees them."""
        self.seat_i = viewer
        try:
            return self.page()
        finally:
            self.seat_i = self.cur

    def watch(self) -> dict:
        """Bart 12-07: the admin (the teacher) runs a game without a seat: the board and every seat, nobody's hand. Like a
        player waiting for their turn, so the page shows the turns go by."""
        p = self.state(self.cur)
        return {**p, 'you': None, 'watch': True, 'phase': 'over' if self.over else 'wait', 'hand': {}, 'objs': [],
                'rewards': 0, 'reach': [], 'giveup': [], 'buycards': [], 'sell': 0, 'fortify': [],
                'can_clear': False, 'route': None, 'draws_left': 0, 'moved': False, 'cleared': False, 'delivered': False, 'shopped': False, 'deal': None}

    def page(self) -> dict:
        t = self.you
        ph = self.phase()
        mine = ph not in ('wait', 'over')
        reach = []
        if ph in ('draw', 'act') and not getattr(self, 'cleared', False):   # also while drawing, to plan
            for to, land, n in EDGES[t.town]:
                ways, blocked = self.ways(t, land, n), self.block == frozenset((t.town, to))
                reach.append({'to': to, 'land': land, 'animal': ANIMAL[land], 'n': n, 'ways': ways, 'pass': PASS.get(land),
                              'ok': bool(ways) and not blocked, 'free': land in t.free, 'blocked': blocked})
        here, need = t.town, self.need_all(t)
        wants = {g: [o[0] for o in t.objs if g in o[1]] for g in VALUE}     # 'goal': this good is not sold to you here
        goods = [{'good': g, 'price': VALUE[g], 'stock': self.stock[here][g], 'need': need[g],
                  'goal': bool(wants[g]) and all(d == here for d in wants[g])}
                 for g in VALUE if self.stock[here][g] or need[g]]
        # Bart 2026-12-07: "The rule either move or trade is bad. you can do everything but in the time limit."
        can_trade = ph == 'act'
        can_play = ph in ('act', 'draw')   # special cards (PLAY_ANY_TIME)
        return {
            'phase': ph, 'round': self.rnd + 1, 'rounds': self.opt.rounds, 'draws_left': self.draws_left if mine else 0,
            'moved': mine and self.moved, 'cleared': mine and getattr(self, 'cleared', False),
            'delivered': mine and getattr(self, 'delivered', False),
            'acts': [self.act_left(), self.opt.actions] if mine and getattr(self.opt, 'actions', 0) else None, 'shopped': mine and getattr(self, 'shopped', False),
            'row': self.row, 'stack': len(self.stack) + len(self.discard), 'srow': self.srow, 'price': self.opt.knight, 'stuck': STUCK,
            'you': t.i, 'cur': self.cur, 'cappts': self.opt.cappts,
            'teams': [{'i': x.i, 'name': self.label(x), 'colour': self.colours[x.i], 'ava': self.avas[x.i],
                       'human': x.i in self.humans, **self.seat(x)} for x in self.teams],
            'hand': dict(+t.hand), 'objs': [{**self.objective(o), 'sources': self.where_to_buy(o)} for o in t.objs],   # hover: where
            'rewards': self.rewards if mine else 0,
            'here': {'town': here, 'name': name(here), 'city': TOWNS[here][3] == 'city', 'goods': goods,
                     'goal': any(here == o[0] for o in t.objs), 'capital': here in REGIONS, 'income': INCOME.get(here),
                     'owner': self.owner.get(here), 'fort': here in self.fort,
                     'claim': None if self.claim_block() else self.needed(here), 'why': self.claim_block(), 'knights': self.needed(here),
                     'can_trade': can_trade},
            'reach': reach,
            'towns': {k: {'name': v[0], 'kind': v[3], 'x': round(XY[k][0], 1), 'y': round(XY[k][1], 1),
                          'owner': self.owner.get(k), 'fort': k in self.fort,
                          'makes': PRODUCERS.get(k, (None,))[0], 'stock': dict(+self.stock[k])} for k, v in TOWNS.items()},
            'robber': {'every': self.opt.robber, 'rob': self.opt.rob},
            'regions': {k: [name(x) for x in v] for k, v in REGIONS.items()},
            'events': self.events[::-1],
            'giveup': [i for i, o in enumerate(t.objs) if o in self.stuck_objs()] if can_trade and not self.gave_up else [],
            'buycards': sorted(self.missing_cards()) if can_trade else [],
            'sell': SELL if ph == 'act' and TOWNS[here][3] == 'city' else 0,
            'fortify': [k for k, o in self.owner.items() if o == t.i and k not in self.fort]
                       if can_play and t.spec['fortify'] and not self.fortified and self.act_left() else [],
            'sources': self.where_to_buy(), 'route': self.guide(), 'danger': self.danger(), 'evn': getattr(self, 'evn', 0),
            'steps': [self.seen(x) for x in self.steps_()[-100:]], 'stepn': getattr(self, 'stepn', 0),
            'won': [x.i for x in self.winners()] if self.over else [],
            'bank': BANK,
            'block': sorted(self.block) if getattr(self, 'block', None) else None,
            'inplay': sorted(PASS[l] for l in self.teams[self.cur].free if l in PASS) if self.turn_on else [],   # passes on the board
            'can_clear': can_play and bool(self.act_left()) and bool(getattr(self, 'block', None)) and here in self.block and t.spec['knight'] > 0,
            'deal': self.deal_offer, 'deal_done': getattr(self, 'deal_done', None), 'deadline': self.deadline, 'secs': getattr(self, 'turn_secs', 0),
        }


# dev server -----------------------------------------------------------------------------------------------------------
# The same game rooms as historyportal.eu/merchants (merchants.py), on this machine: no Laravel, no PHP.
HERE = Path(__file__).parent
WEB = HERE.parents[2] / 'public/merchants'       # the page (index.html) and bundle.py's files, as deployed
DATA = Path.home() / '.cache/merchants-8765'    # one per port (main)
TYPES = {'.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.js': 'text/javascript', '.json': 'application/json',
         '.mp4': 'video/mp4', '.mp3': 'audio/mpeg'}


class Handler(BaseHTTPRequestHandler):
    def send(self, code: int, body: bytes, kind: str):
        self.send_response(code)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store' if code != 200 or kind.startswith(('text/html', 'application/json')) else 'max-age=600')
        self.end_headers()
        self.wfile.write(body)

    def json(self, code: int, data: dict):
        self.send(code, json.dumps(data).encode(), 'application/json')

    def do_GET(self):
        path, _, query = self.path.partition('?')
        if path in ('/', '/index.html', '/merchants/', '/merchants/index.html'):
            return self.send(200, (WEB / 'index.html').read_bytes(), 'text/html; charset=utf-8')
        if path == '/api/merchants/games':
            return self.json(200, {'games': merchants.open_games(DATA), 'now': time.time()})
        if path == '/api/merchants/state':
            q = {k: v[0] for k, v in urllib.parse.parse_qs(query).items()}
            code, body = merchants.read_page(DATA, q.get('code', ''), q.get('token', ''), q.get('v'), q.get('after'))
            return self.json(code, body)
        rel = path.removeprefix('/merchants/').lstrip('/')
        f = (WEB / rel).resolve()
        if re.fullmatch(r'[a-z]+(/[a-z_]+)?(-[a-z]+)?\.(webp|svg)|(vendor|lib)/[A-Za-z]+(\.[a-z]+)?\.min\.js|[a-z-]+\.(webp|svg|json)|tour/[a-z]+-[0-9a-f]{8}\.mp3|sfx/[a-z]+\.mp3|ava/[0-9]{1,2}\.webp|fonts/[a-z0-9-]+\.woff2', rel) \
                and f.is_relative_to(WEB) and f.is_file():
            return self.send(200, f.read_bytes(), TYPES[f.suffix])
        self.send(404, b'not found', 'text/plain')

    def do_POST(self):
        op = self.path.partition('?')[0].removeprefix('/api/merchants/')
        size = int(self.headers.get('Content-Length') or 0)
        if size > 8192:
            return self.json(413, {'error': 'Too big.'})
        try:
            body = json.loads(self.rfile.read(size) or b'{}')
        except json.JSONDecodeError:
            body = None
        if not isinstance(body, dict):
            return self.json(422, {'error': 'Bad request.'})
        code, out = merchants.handle(DATA, op, body)
        self.json(code, out)

    def log_message(self, *args):
        pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8765)
    port = ap.parse_args().port
    global DATA
    DATA = DATA.with_name(f'merchants-{port}')
    DATA.mkdir(parents=True, exist_ok=True)
    print(f'Merchants & Bandits: open http://localhost:{port}  (Ctrl+C stops)')
    ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()


if __name__ == '__main__':
    import merchants            # here, not at the top: merchants imports this file
    import urllib.parse
    main()
