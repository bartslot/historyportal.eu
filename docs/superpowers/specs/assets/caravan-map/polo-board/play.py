"""Play Caravan v4 against the bots in the browser. Bart asked on 2026-12-06: "Can I please play it against other bots?
and can you deal me the cards online?"

The rules and the bots are polosim's (already tested). You take one seat, and the bots play their turns between
yours. Run from this folder:
  python3 play.py [--port 8765]
then open http://localhost:8765. Everything stays on this machine. The card pictures come from ~/BartsMedia; a card
without a picture yet is drawn as a plain coloured card."""
import argparse
import base64
import functools
import io
import json
import pickle
import random
import re
import threading
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image

import build
import polosim
from polosim import ANIMAL, CITIES, EDGES, HOMES, PASS, PAY, PRODUCERS, REGION_OF, REGIONS, STUCK, VALUE, Game, Team
from places import RIVER, ROADS, SEA, TOWNS

MEDIA = Path.home() / 'BartsMedia/historyportal/topics/caravan-game/v4'
UI = MEDIA / 'ui'                               # coins.webp (Bart's silver coins, 2026-12-06)
CARDS = MEDIA / 'cards/final'
PAINTED = MEDIA / 'board/terrain-gpt.svg'      # ChatGPT's paint-over of the flat board (terrain_maps.py gpt)
# Card picture numbers from specs/2026-12-06-caravan-v4-card-art.md
PICTURE = {'horse': '01', 'camel': '02', 'donkey': '03', 'boat': '04a', 'knight': '05', 'fortify': '06',
           'pass_mountains': '07', 'pass_steppe': '08', 'pass_desert': '09', 'bandits': '10',
           'glass': '11', 'silk': '12', 'spices': '13', 'jade': '14',
           'venice': '15', 'constantinople': '16', 'konya': '17', 'aleppo': '18', 'tabriz': '19', 'baghdad': '20',
           'isfahan': '21', 'hormuz': '22', 'damascus': '23', 'trebizond': '24', 'thessalonica': '25', 'ragusa': '26'}
NAMES = {'you': 'You', 'han': 'Han builder', 'traveller': 'Traveller', 'eco': 'Trader', 'warlord': 'Warlord',
         'balanced': 'All-rounder'}
COLOUR = {'you': '#dc2626', 'han': '#7c3aed', 'traveller': '#facc15', 'eco': '#06b6d4', 'warlord': '#111827',
          'balanced': '#f97316'}           # not white: white is a city nobody owns (Bart, 2026-12-06)
SPECIAL_NAME = {'knight': 'Knight', 'fortify': 'Fortify', 'pass_mountains': 'Free passage: mountains',
                'pass_steppe': 'Free passage: steppe', 'pass_desert': 'Free passage: desert'}
DEFAULT_BOTS = ['balanced', 'han', 'eco', 'warlord']
XY = build.town_xy()


def road_lines() -> dict:
    """(from, to, 'land' or 'water') -> the drawn line of that road, in board pixels, both ways (river downstream)."""
    out = {}
    for edges, cls, kind, px in ((ROADS, 'road', 'land', False), (SEA, 'sea', 'water', True), (RIVER, 'river', 'water', False)):
        for (a, b, _), (_, line) in zip(edges, build.links(edges, XY, cls, pixels=px)):
            out[a, b, kind] = line
            if edges is not RIVER:
                out[b, a, kind] = line[::-1]
    return out


LINES = road_lines()


class Nope(Exception):
    """A move the rules do not allow; the message is shown to the player."""


def name(town: str) -> str:
    return TOWNS[town][0]


def cargo_text(cargo: Counter) -> str:
    return ', '.join(f'{n} {g}' for g, n in sorted(cargo.items()))


class Table(Game):
    """One game: polosim's Game with a human seat ('you') and a log in words."""

    def __init__(self, bots: list, seed: int, home: str = None):
        self.want_home = home
        self.offer, self.rewards, self.events, self.trail = None, 0, [], []
        self.turn_on = self.moved = self.dealt = self.stopped = self.auto_end = self.gave_up = False
        self.fortified = self.rewarding = False
        self.draws_left, self.rnd, self.cur, self.over = 0, 0, 0, False
        rng = random.Random(seed)
        self.gid = seed
        seats = bots + ['you']
        rng.shuffle(seats)
        super().__init__(seats, rng, polosim.options([]))
        self.you = next(t for t in self.teams if t.persona == 'you')
        self.run()

    # hooks into polosim -------------------------------------------------------------------------------------------
    def settle_homes(self):
        """You pick your home first (in the New game dialog), then the bots take the other homes."""
        self.say(f'New game: {len(self.teams)} teams, {self.opt.rounds} rounds.')
        you = next(t for t in self.teams if t.persona == 'you')
        self.settle(you, self.want_home if self.want_home in self.free else self.rng.choice(self.free))
        super().settle_homes()

    def settle(self, t: Team, home: str):
        super().settle(t, home)
        dest, cargo = t.obj
        if t.persona == 'you':
            self.say(f'You start in {name(home)}: you own it and carry {cargo_text(cargo)} for {name(dest)}.')
        else:
            self.say(f'{NAMES[t.persona]} starts in {name(home)}: owns it and carries {cargo_text(cargo)} for {name(dest)}.')
        self.step('home', t, town=home, cargo=dict(cargo), dest=dest)

    def pick_obj(self, t: Team, k: int) -> tuple:
        if t.persona != 'you' or k == 1:
            return super().pick_obj(t, k)
        if t.obj:
            self.objs.append(t.obj)
        self.offer = [self.objs.popleft() for _ in range(k)]
        return None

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

    def pay(self, t: Team, land: str, n: int) -> bool:
        before = t.spec[PASS[land]] if land in PASS else 0
        ok = super().pay(t, land, n)
        self.paid = (land, n, land in PASS and t.spec[PASS[land]] < before) if ok else None
        return ok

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
        super().take_town(t, town)
        self.step('claim', t, town=town, card='knight')

    def deliver(self, t: Team) -> bool:
        n0, coins = len(self.steps_()), t.coins
        dest, cargo = t.obj if t.obj else (None, None)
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

    def bandits(self, r: int):
        region = self.strike[r]
        before = {t.i: (t.spec['knight'], Counter(t.carry)) for t in self.teams}
        super().bandits(r)
        hit, hits = [], []
        for t in self.teams:
            if REGION_OF[t.town] != region:
                continue
            k, carry = before[t.i]
            who, you = NAMES[t.persona], t is self.you
            lost = carry - t.carry
            if t.spec['knight'] < k:
                hit.append(f'{who} {"lose" if you else "loses"} a knight')
                hits.append({'who': t.i, 'knight': True})
            elif lost:
                hit.append(f'{who} {"lose" if you else "loses"} {cargo_text(lost)} in {name(t.town)}')
                hits.append({'who': t.i, 'lost': dict(lost)})
            else:
                hit.append(f'{who} {"are" if you else "is"} safe')
                hits.append({'who': t.i, 'safe': True})
        self.say(f'Bandits strike the {name(region)} region: ' + ('; '.join(hit) if hit else 'nobody there') + '.')
        self.step('bandits', None, region=region, towns=REGIONS[region], card='bandits', hits=hits)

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
        return bool(self.offer or self.rewards)

    def run(self):
        """Play bots until it is your turn, a choice waits for you, or the game ends."""
        while not self.over and not self.pending():
            t = self.teams[self.cur]
            if t is self.you:
                if not self.turn_on:
                    self.start_turn()
                    continue
                if self.auto_end:
                    self.end_turn()
                    continue
                return
            self.step('turn', t)
            self.bot_turn(t)
            self.next_seat()

    def start_turn(self):
        self.turn_on, self.moved, self.dealt, self.stopped, self.auto_end, self.gave_up = True, False, False, False, False, False
        self.fortified = False
        self.draws_left = self.opt.draw
        self.step('turn', self.you)
        if self.deliver(self.you):
            self.say(f'You deliver in {name(self.you.town)}.')

    def end_turn(self):
        self.turn_on = self.auto_end = False
        self.next_seat()

    def next_seat(self):
        self.cur += 1
        if self.cur < len(self.teams):
            return
        if self.opt.bandits == 'on':
            self.bandits(self.rnd)
        self.restock()
        self.check()
        self.cur, self.rnd = 0, self.rnd + 1
        if self.rnd == self.opt.rounds:
            self.over = True
            won = [NAMES[t.persona] for t in self.winners()]
            self.rnd -= 1
            self.say(f'Game over. Winner: {" and ".join(won)} with {self.score(self.winners()[0])[0]} points.')
            return
        for t in self.teams:
            t.taxed_at = None
        self.step('round', None, n=self.rnd + 1)

    def winners(self) -> list:
        """Most points; a tie goes to more deliveries (polosim's score)."""
        top = max(self.score(t) for t in self.teams)
        return [t for t in self.teams if self.score(t) == top]

    def bot_turn(self, t: Team):
        start, coins, done, owned = t.town, t.coins, t.deliveries, dict(self.owner)
        dropped, bought = t.st['dropped'], t.st['cards_bought']
        self.trail = []
        self.turn(t)
        parts = []
        hops = [x for x in self.trail if x[0] in TOWNS]
        if hops:
            tax = sum(x[1] for x in hops)
            parts.append('travels ' + ' > '.join(name(x) for x in [start] + [h[0] for h in hops])
                         + (f' (pays {tax} tax)' if tax else ''))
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
        self.say(f'{NAMES[t.persona]} ' + (', '.join(parts) if parts else 'waits and draws cards')
                 + f'. Coins {coins} > {t.coins}.')
        steps = self.steps_()
        if steps and steps[-1]['who'] == t.i:
            steps[-1]['evn'] = self.evn       # the turn's line shows with its last step, not with the next turn

    # your actions -----------------------------------------------------------------------------------------------
    def act(self, a: dict):
        if self.over:
            raise Nope('The game is over. Start a new one.')
        kind = a.get('type')
        if kind == 'reward':
            self.choose_reward(int(a['i']))
        elif kind == 'objective':
            self.choose_objective(int(a['i']))
        elif self.pending():
            raise Nope('Choose your reward card first.' if self.phase() == 'reward' else 'Choose your objective first.')
        elif not self.turn_on:
            raise Nope('It is not your turn.')
        elif kind == 'draw':
            self.draw_card(a.get('i'))
        elif self.phase() == 'draw':
            raise Nope(f'Take {self.draws_left} more transport card{"s" if self.draws_left > 1 else ""} first.')
        elif kind == 'move':
            self.go(a['to'])
        elif kind == 'end':
            self.end_turn()
        elif kind == 'goods':
            self.buy_good(a['good'])
        else:
            self.trade(kind, a)
        self.run()

    def choose_reward(self, i: int):
        if not self.rewards or not 0 <= i < len(self.srow):
            raise Nope('No reward card to choose.')
        card = self.srow[i]
        self.rewarding = True
        self.take_special(self.you, card)
        self.rewarding = False
        self.rewards -= 1
        self.say(f'You take a {SPECIAL_NAME[card]} card as reward.')

    def choose_objective(self, i: int):
        if not self.offer or self.rewards or not 0 <= i < len(self.offer):
            raise Nope('No objective to choose.')
        self.you.obj = self.offer.pop(i)
        self.objs.extend(self.offer)
        self.offer = None
        self.say(f'Your new objective: {cargo_text(self.you.obj[1])} to {name(self.you.obj[0])}.')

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

    def go(self, to: str):
        t = self.you
        if self.dealt:
            raise Nope('You traded this turn: move or trade, never both.')
        if self.stopped:
            raise Nope('You stopped here this turn.')
        roads = sorted((e for e in EDGES[t.town] if e[0] == to), key=lambda e: (e[2], e[1] == 'water'))
        if not roads:
            raise Nope(f'No road from {name(t.town)} to {name(to)}.')
        road = next((e for e in roads if self.can_pay(t, e[1], e[2])), None)
        if road is None:
            _, land, n = roads[0]
            raise Nope(f'This road costs {n} {ANIMAL[land]} card{"s" if n > 1 else ""}; you hold {t.hand[ANIMAL[land]]}.')
        _, land, n = road
        self.pay(t, land, n)
        self.trail = []
        tax = self.enter(t, to)
        self.moved = True
        owner = self.owner.get(to)
        self.say(f'You travel to {name(to)}' + (f' and pay {tax} tax to {NAMES[self.teams[owner].persona]}' if tax else '') + '.')
        coins = t.coins
        if self.deliver(t):
            self.say(f'You deliver your cargo in {name(to)} for {t.coins - coins} coins.')
            self.stopped = self.auto_end = True

    def buy_good(self, good: str):
        t = self.you
        if t.obj is None or t.town == t.obj[0]:
            raise Nope('Your cargo must come from another town than its goal.')
        if not self.missing(t)[good]:
            raise Nope(f'Your objective needs no more {good}.')
        if not self.stock[t.town][good]:
            raise Nope(f'{name(t.town)} has no {good} left.')
        if t.coins < VALUE[good]:
            raise Nope(f'{good.capitalize()} costs {VALUE[good]} coins; you have {t.coins}.')
        self.stock[t.town][good] -= 1
        t.carry[good] += 1
        self.pay_market(t, VALUE[good])
        self.step('goods', t, town=t.town, goods={good: 1}, card=good, **self.market_to(t, {good: 1}))
        if self.moved:
            self.stopped = True           # buying on arrival ends the journey (polosim --buy arrive)
        else:
            self.dealt = True
        self.say(f'You buy 1 {good} in {name(t.town)} for {VALUE[good]}.')

    def trade(self, kind: str, a: dict):
        t = self.you
        if self.moved:
            raise Nope('You travelled this turn: move or trade, never both.')
        if kind == 'special':
            self.buy_special(int(a['i']))
        elif kind == 'claim':
            why = self.claim_block()
            if why:
                raise Nope(why)
            self.take_town(t, t.town)
            self.say(f'You take {name(t.town)}.')
        elif kind == 'fortify':
            town = a['town']
            if self.fortified:
                raise Nope('You can fortify one capital a turn.')
            if not t.spec['fortify'] or self.owner.get(town) != t.i or town in self.fort:
                raise Nope('You need a Fortify card and an unfortified capital of your own.')
            self.fortified = True
            self.fort.add(town)
            self.spend_special(t, 'fortify')
            self.say(f'You fortify {name(town)}.')
        elif kind == 'buycard':
            animal = a['animal']
            if animal not in self.missing_cards():
                raise Nope(f'You may buy only a card you miss for a road from {name(t.town)}.')
            if t.coins < STUCK:
                raise Nope(f'A transport card costs {STUCK} coins; you have {t.coins}.')
            if not self.buy_card(t, animal):
                raise Nope(f'No {animal} card is left to buy.')
            self.say(f'You buy a {a["animal"]} card for {STUCK} coins.')
        elif kind == 'drop':
            if not self.may_give_up():
                raise Nope('You can give up an objective once a turn, and only when you cannot pay for its goods.')
            self.gave_up = True
            t.st['dropped'] += 1
            t.obj = self.pick_obj(t, 3)
            self.say('You give up your objective.')
        else:
            raise Nope(f'Unknown action {kind}.')
        self.dealt = True

    def buy_special(self, i: int):
        t = self.you
        if TOWNS[t.town][3] != 'city':
            raise Nope('Special cards are sold in cities only.')
        if not 0 <= i < len(self.srow):
            raise Nope('That card is gone.')
        if t.coins < self.opt.knight:
            raise Nope(f'A special card costs {self.opt.knight} coins; you have {t.coins}.')
        t.coins -= self.opt.knight
        self.bank_in += self.opt.knight
        card = self.srow[i]
        self.take_special(t, card)
        self.say(f'You buy a {SPECIAL_NAME[card]} card for {self.opt.knight} coins (coins {t.coins + self.opt.knight} > {t.coins}).')

    def missing_cards(self) -> set:
        """Animals you lack for a road out of your town (a free passage card does not count as lacking)."""
        t = self.you
        return {ANIMAL[land] for _, land, n in EDGES[t.town] if not self.can_pay(t, land, n)}

    def guide(self) -> dict | None:
        """The way to your next stop: the nearest town selling a good you still need, else your goal city."""
        t = self.you
        if not t.obj:
            return None
        sources = self.where_to_buy()
        stops = [(s['town'], g) for g, towns in sources.items() for s in towns]
        if self.missing(t) and not stops:
            return None
        to, why = min(stops, key=lambda s: polosim.DIST[t.town][s[0]]) if stops else (t.obj[0], 'goal')
        _, prev = polosim.dijkstra(t.town)
        steps, x = [], to
        while x != t.town:
            u, land, n = prev[x]
            steps.append({'from': u, 'to': x, 'name': name(x), 'land': land, 'animal': ANIMAL[land], 'n': n})
            x = u
        steps.reverse()
        line = [[round(x, 1), round(y, 1)] for s in steps
                for x, y in LINES[s['from'], s['to'], 'water' if s['land'] == 'water' else 'land']]
        return {'to': to, 'name': name(to), 'why': why, 'steps': steps, 'line': line}

    def danger(self) -> str | None:
        """What this round's bandits will take from you if you end the round where you are; None when safe."""
        t, region = self.you, self.strike[self.rnd]
        if REGION_OF[t.town] != region:
            return None
        if self.owner.get(region) == t.i or self.owner.get(t.town) == t.i or t.taxed_at == t.town:
            return None
        if t.spec['knight']:
            return 'a knight card'
        lose, out = sum(t.carry.values()) // 2, Counter()
        for g in sorted(t.carry, key=lambda g: -VALUE[g]):
            k = min(lose, t.carry[g])
            out[g], lose = k, lose - k
        return cargo_text(+out) or None

    def where_to_buy(self) -> dict:
        """For each good your objective still needs: the towns that have it now, nearest first."""
        t = self.you
        if not t.obj:
            return {}
        return {g: [{'town': x, 'name': name(x), 'stock': self.stock[x][g]}
                    for x in sorted(TOWNS, key=lambda x: polosim.DIST[t.town][x])
                    if self.stock[x][g] and x != t.obj[0]] for g in self.missing(t)}

    def may_give_up(self) -> bool:
        t = self.you
        need = self.missing(t) if t.obj else Counter()
        return not self.gave_up and bool(need) and t.coins < min(VALUE[g] for g in need)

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
        return None

    # what the page shows ----------------------------------------------------------------------------------------
    def phase(self) -> str:
        if self.draws_left and not (self.row or self.stack or self.discard):
            self.draws_left = 0           # every transport card is in someone's hand: nothing to take
        if self.over:
            return 'over'
        if self.rewards and self.srow:
            return 'reward'
        if self.offer:
            return 'objective'
        if not self.turn_on:
            return 'wait'
        return 'draw' if self.draws_left else 'act'

    def objective(self, o) -> dict:
        dest, cargo = o
        return {'dest': dest, 'name': name(dest), 'cargo': dict(cargo), 'pay': polosim.obj_pay(o, self.opt.far),
                'far': self.opt.far * polosim.reach(o),
                'cost': sum(VALUE[g] * n for g, n in cargo.items())}

    def state(self) -> dict:
        t = self.you
        ph = self.phase()
        reach = []
        if ph in ('draw', 'act') and not self.dealt and not self.stopped:     # shown while drawing too, to plan
            for to, land, n in EDGES[t.town]:
                reach.append({'to': to, 'land': land, 'animal': ANIMAL[land], 'n': n, 'ok': self.can_pay(t, land, n)})
        here, need = t.town, (self.missing(t) if t.obj else Counter())
        back = {PRODUCERS[here][0]: PRODUCERS[here][2]} if here in PRODUCERS else {}
        goods = [{'good': g, 'price': VALUE[g], 'stock': self.stock[here][g], 'need': need[g], 'back': back.get(g, 0)}
                 for g in VALUE if self.stock[here][g] or need[g]]
        can_trade = ph == 'act' and not self.moved
        return {
            'phase': ph, 'round': self.rnd + 1, 'rounds': self.opt.rounds, 'draws_left': self.draws_left,
            'moved': self.moved, 'dealt': self.dealt, 'stopped': self.stopped,
            'row': self.row, 'stack': len(self.stack) + len(self.discard), 'srow': self.srow, 'price': self.opt.knight, 'stuck': STUCK,
            'you': t.i, 'cur': self.cur, 'cap': self.opt.cap, 'cappts': self.opt.cappts,
            'teams': [{'i': x.i, 'persona': x.persona, 'name': NAMES[x.persona], 'colour': COLOUR[x.persona],
                       **self.seat(x)} for x in self.teams],
            'hand': dict(+t.hand), 'obj': self.objective(t.obj) if t.obj else None,
            'offer': [self.objective(o) for o in self.offer] if self.offer else None, 'rewards': self.rewards,
            'here': {'town': here, 'name': name(here), 'city': TOWNS[here][3] == 'city', 'goods': goods,
                     'goal': bool(t.obj) and here == t.obj[0], 'capital': here in REGIONS,
                     'owner': self.owner.get(here), 'fort': here in self.fort,
                     'claim': None if self.claim_block() else self.needed(here), 'why': self.claim_block(),
                     'can_trade': can_trade},
            'reach': reach,
            'towns': {k: {'name': v[0], 'kind': v[3], 'x': round(XY[k][0], 1), 'y': round(XY[k][1], 1),
                          'region': REGION_OF[k], 'owner': self.owner.get(k), 'fort': k in self.fort,
                          'makes': PRODUCERS.get(k, (None,))[0]} for k, v in TOWNS.items()},
            'strike': {'now': self.strike[self.rnd],
                       'next': self.strike[self.rnd + 1] if self.rnd + 1 < self.opt.rounds else None},
            'regions': {k: [name(x) for x in v] for k, v in REGIONS.items()},
            'events': self.events[::-1],
            'drop_ok': can_trade and self.may_give_up(),
            'buycards': sorted(self.missing_cards()) if can_trade else [],
            'fortify': [k for k, o in self.owner.items() if o == t.i and k not in self.fort]
                       if can_trade and t.spec['fortify'] and not self.fortified else [],
            'sources': self.where_to_buy(), 'route': self.guide(), 'danger': self.danger(), 'evn': getattr(self, 'evn', 0),
            'steps': self.steps_()[-100:], 'stepn': getattr(self, 'stepn', 0), 'gid': getattr(self, 'gid', 0),
            'won': [x.i for x in self.winners()] if self.over else [],
            'value': VALUE, 'pay': PAY, 'homes': [{'town': h, 'name': name(h), 'good': PRODUCERS[h][0]} for h in HOMES],
        }


# server ---------------------------------------------------------------------------------------------------------------
LOCK = threading.Lock()
GAME = {'table': None}
HERE = Path(__file__).parent
SAVE = Path.home() / '.cache/caravan-play-8765.pickle'    # the game survives a server restart; one per port


def save():
    SAVE.parent.mkdir(parents=True, exist_ok=True)
    SAVE.write_bytes(pickle.dumps(GAME['table']))


def table() -> Table:
    """The game in play: the saved one after a restart, else a new one."""
    if GAME['table'] is None:
        try:
            GAME['table'] = pickle.loads(SAVE.read_bytes())
            for k, v in vars(polosim.options([])).items():     # rules added since the save keep their default
                if not hasattr(GAME['table'].opt, k):
                    setattr(GAME['table'].opt, k, v)
        except (OSError, pickle.UnpicklingError, AttributeError, EOFError):
            GAME['table'] = Table(DEFAULT_BOTS, random.randrange(10**6))
            save()
    return GAME['table']


@functools.lru_cache(maxsize=2)    # ponytail: read once; restart the server after redrawing the board
def board_svg(style: str) -> str:
    if style == 'painted' and PAINTED.exists():
        text = PAINTED.read_text()
        png = re.search(r'data:image/png;base64,([^"]+)', text)
        if png:                     # the svg embeds a 10 MB png for rsvg-convert; webp loads far faster
            buf = io.BytesIO()
            Image.open(io.BytesIO(base64.b64decode(png[1]))).save(buf, 'WEBP', quality=88)
            text = text.replace(png[0], 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode())
        return text
    page = (HERE / 'index.html').read_text()
    return re.search(r'<svg .*</svg>', page, re.S).group(0)


def picture(key: str):
    num = PICTURE.get(key)
    if not num:
        return None
    hits = sorted(CARDS.glob(f'{num}-*.webp'))
    return hits[0] if hits else None


class Handler(BaseHTTPRequestHandler):
    def send(self, code: int, body: bytes, kind: str):
        self.send_response(code)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'max-age=600' if kind == 'image/webp' else 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def json(self, code: int, data: dict):
        self.send(code, json.dumps(data).encode(), 'application/json')

    def do_GET(self):
        if self.path in ('/', '/index.html'):
            return self.send(200, (HERE / 'play.html').read_bytes(), 'text/html; charset=utf-8')
        if self.path.startswith('/board.svg'):
            style = 'painted' if self.path.endswith('style=painted') else 'flat'
            return self.send(200, board_svg(style).encode(), 'image/svg+xml')
        if self.path.startswith('/ui/') and re.fullmatch(r'/ui/[a-z-]+\.webp', self.path):
            f = UI / self.path[4:]
            return self.send(200, f.read_bytes(), 'image/webp') if f.exists() else self.send(404, b'', 'text/plain')
        if self.path.startswith('/card/'):
            pic = picture(self.path[len('/card/'):])
            if pic:
                return self.send(200, pic.read_bytes(), 'image/webp')
            return self.send(404, b'', 'text/plain')
        if self.path == '/api/state':
            with LOCK:
                return self.json(200, table().state())
        self.send(404, b'not found', 'text/plain')

    def do_POST(self):
        size = int(self.headers.get('Content-Length') or 0)
        try:
            body = json.loads(self.rfile.read(size) or b'{}')
        except json.JSONDecodeError:
            body = None
        if not isinstance(body, dict):
            return self.json(400, {'error': 'Bad request.'})
        with LOCK:
            try:
                if self.path == '/api/new':
                    asked = body.get('bots')
                    bots = [b for b in asked if b in NAMES and b != 'you'][:4] if isinstance(asked, list) else []
                    home = body.get('home') if body.get('home') in HOMES else None
                    GAME['table'] = Table(bots or DEFAULT_BOTS, random.randrange(10**6), home)
                elif self.path == '/api/act':
                    table().act(body)
                else:
                    return self.json(404, {'error': 'Unknown request.'})
            except Nope as e:
                return self.json(400, {'error': str(e), 'state': GAME['table'].state()})
            except (KeyError, ValueError, TypeError) as e:
                state = GAME['table'].state() if GAME['table'] else None
                return self.json(400, {'error': f'Bad action ({e}).', 'state': state})
            save()
            return self.json(200, GAME['table'].state())

    def log_message(self, *args):
        pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8765)
    port = ap.parse_args().port
    global SAVE
    SAVE = SAVE.with_name(f'caravan-play-{port}.pickle')
    print(f'Caravan: open http://localhost:{port}  (Ctrl+C stops)')
    ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()


if __name__ == '__main__':
    main()
