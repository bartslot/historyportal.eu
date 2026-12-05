"""Caravan v4 design simulator: greedy bots play the draft rules on the v4 board (v4board.py). A design tool to settle
numbers before the rules go into PHP; not the game engine. Usage:
  v4sim.py [--games N] [--seed S] [--teams 4] [--rounds 15] [--coins 8] [--hand 7] [--boats 6]
           [--bandits none|six|fivesix|track] [--bots greedy,careful,...]

Draft rules (docs/superpowers/specs/2026-12-04-caravan-v4-playtest-rules-design.md, numbers marked draft):
- Goods: a town that makes a good sells it for GOOD_PRICE. A walled city buys goods at its market price: 1, 2 or 3
  coins as the good's nearest source is under 3, 3 to 5, or 6 and more moves away. A wagon carries CAPACITY goods.
- Each team holds an objective: buy GOODS_PER goods at X, deliver them to the city Y, paid twice Y's market price. Those
  goods cannot be sold anywhere else. It sets out from X; after a delivery it picks the next objective (the nearer of
  two) and travels on.
- A turn: draw one card, then MOVE one space or TRADE, never both.
  MOVE: pay one card of the space's land (horse, camel, donkey, boat); towns are free; the ferry is free, downstream only.
  Stuck: pay STUCK_PRICE coins for an animal card of your choice from the stack, anywhere, and move. Boats cannot be
  bought: they come from the stack or a swap.
  TRADE (in a town, all of these in one turn): deliver, then buy the goods, buy animal cards (ANIMAL_PRICE each), sell
  cards (SELL_PRICE each), buy a guard
  in a city (GUARD_PRICE), or swap cards for one random card from the stack, once a turn (village 2:1, city 1:1; a
  road 3:1). A boat counts twice in a swap.
- Bandits: one die for the table after every round: six strikes on a 6, fivesix on a 5 or 6, track moves the bandits
  one step on a 6 and strikes on the third step. A strike takes half the coins (--loot coins) or half the goods
  (--loot goods, extra goods first; halves round down) of every team outside a town, unless its guard takes the blow (the guard is gone).
- Region bandits (--bandits roam|roam56|rival|rival6, Bart 12-05): the board has 6 bandit regions, one per die number
  (v4board.REGIONS). The bandits hold one region: its road spaces are closed, so teams take another route. When they
  move into a region, every team on its roads is caught: half its goods are taken (a guard takes the blow), then
  see --caught. roam: after every round the die picks their region. roam56: on a 5 or 6, a
  second roll picks it. rival: on a 5 or 6, the team in last place sets them in any region. rival6: same, on a 6.
- --voyage: one boat card pays a whole crossing (port to port); sailing on to the next sea space is free.
- --escort: a guard walks a team through the bandits' roads (spent there, home at the next town); a boxed-in team
  in a city hires one. --caught back|flee|hold: after the robbery a caught team goes back to the last town it left,
  flees to the nearest town, or is held where it is until the bandits move on.
- --limit N: a hand limit; at the end of its turn a team discards down to N cards (0: no limit).
- --saturate (Bart's growing markets): every sale of a good in a city lowers that city's price for it one step (to 1).
- Most coins after the last round wins."""
import argparse, heapq, random
from collections import Counter, deque
import v4board as B

LAND, EDGES = B.graph()
TOWNS, CITIES = set(B.TOWNS), {k for k, v in B.TOWNS.items() if v[1] == 'city'}
SOURCES = {k for k, v in B.TOWNS.items() if v[4]}
CARD = {'s': 'horse', 'd': 'camel', 'm': 'donkey', 'w': 'boat'}
GOODS_PER, GOOD_PRICE, PAY, CAPACITY = 3, 1, 2, 6   # draft: 3 goods bought at 1, paid twice Y's price; 6 in a wagon
STUCK_PRICE, ANIMAL_PRICE, GUARD_PRICE, SELL_PRICE = 2, 1, 2, 1
SWAP = {'city': 1, 'village': 2, 'road': 3}   # your cards for one random card
GOOD_SOURCES = {g: [k for k, v in B.TOWNS.items() if v[4] == g] for g in ('silk', 'spices', 'glass')}
STRIKE = {'none': (), 'six': (6,), 'fivesix': (5, 6)}
TRACK_STEPS = 3
REGION = B.regions()                     # road space -> bandit region (die number)
REGION_NODES = {r: frozenset(n for n, x in REGION.items() if x == r) for r in B.REGIONS}
ROAMING = {'roam', 'roam56', 'rival', 'rival6'}
UNREACHABLE = 15                         # turns a closed-off goal counts as, for the rival bot
SEA = frozenset(n for n, l in LAND.items() if l == 'w')
MOVE_ODDS = {'roam': 5 / 6, 'roam56': 5 / 18, 'rival': 1 / 3, 'rival6': 1 / 6}   # chance a round that they move on


def base_price(city, good):
    """A city's market price: the further from the good's nearest source, the more it pays."""
    m = min(MOVES[s][city] for s in GOOD_SOURCES[good])
    return 1 if m < 3 else 2 if m < 6 else 3


def kind(node):
    return B.TOWNS[node][1] if node in TOWNS else 'road'


def moves_from(a):
    """Fewest moves from a to every node (the ferry one way)."""
    dist, q = {a: 0}, deque([a])
    while q:
        n = q.popleft()
        for m in EDGES.get(n, []):
            if m not in dist:
                dist[m] = dist[n] + 1
                q.append(m)
    return dist


MOVES = {n: moves_from(n) for n in LAND}


REV = {}
for _a, _bs in EDGES.items():
    for _b in _bs:
        REV.setdefault(_b, []).append(_a)


VOYAGE = False                           # --voyage: one boat card pays a whole crossing, port to port


def card_for(frm, to):
    """The card a move from frm to to costs, or None (towns, the ferry, sailing on during a paid voyage)."""
    if LAND[to] in (None, 'r') or (VOYAGE and LAND[to] == 'w' and LAND[frm] == 'w'):
        return None
    return CARD[LAND[to]]


def cost_to(goal, hand, closed=frozenset()):
    """Dijkstra backwards from goal: turns to reach it, a space without a card in hand counting 1.5 turns more
    (a boat 4). Closed spaces (the bandits' region) cannot be entered."""
    dist, heap = {goal: 0.0}, [(0.0, goal)]
    while heap:
        d, n = heapq.heappop(heap)
        if d > dist[n] or n in closed:
            continue
        for m in REV.get(n, []):
            if m in closed:
                continue
            c = card_for(m, n)
            step = 1 + (0 if c is None or hand[c] else 4 if c == 'boat' else 1.5)
            if d + step < dist.get(m, 1e9):
                dist[m] = d + step
                heapq.heappush(heap, (d + step, m))
    return dist


class Game:
    def __init__(self, rng, args):
        self.rng, self.a = rng, args
        self.stack = [c for c, n in (('horse', 14), ('donkey', 14), ('camel', 10), ('boat', args.boats)) for _ in range(n)]
        rng.shuffle(self.stack)
        self.discard = []
        self.objectives = list(B.OBJECTIVES)
        rng.shuffle(self.objectives)
        bots = [b for i, b in zip(range(args.teams), __import__('itertools').cycle(args.bots.split(',')))]
        rng.shuffle(bots)
        self.teams = []
        for i in range(args.teams):
            obj = self.objectives.pop()
            self.teams.append({'seat': i, 'bot': bots[i], 'at': obj[1], 'obj': obj, 'first': obj, 'goods': 0, 'extra': 0,
                               'coins': args.coins, 'hand': Counter(self.draw() for _ in range(args.hand)), 'guard': False,
                               'delivered': 0, 'traded': 0, 'waits': 0, 'spent': 0, 'lost': 0, 'sea': 0, 'moves': 0,
                               'from': obj[1], 'detours': 0, 'boxed': 0, 'caught': 0, 'escorted': False})
        self.track, self.strikes, self.leader5, self.round, self.sold = 0, 0, None, 1, Counter()
        self.camp, self.closed = None, frozenset()      # region bandits: the region they hold, its road spaces

    def draw(self):
        if not self.stack:
            self.stack, self.discard = self.discard, []
            self.rng.shuffle(self.stack)
        return self.stack.pop() if self.stack else None

    def take(self, card):
        """Take one card of this kind from the stack (or the discard pile): bought cards come from the supply."""
        for pile in (self.stack, self.discard):
            if card in pile:
                pile.remove(card)
                return True
        return False

    def buy(self, t, card, cost):
        if card == 'boat' or t['coins'] - cost < self.reserve(t) or not self.take(card):
            return False
        t['coins'] -= cost
        t['spent'] += cost
        t['hand'][card] += 1
        return True

    def pay(self, t, card):
        t['hand'][card] -= 1
        self.discard.append(card)

    def new_objective(self, t):
        if not self.objectives:
            self.objectives = [o for o in B.OBJECTIVES if all(o != u['obj'] for u in self.teams)]
            self.rng.shuffle(self.objectives)
        # The next objective: the one whose X is nearest (a team picks from two, like a hand of two cards).
        pick = self.objectives[-2:]
        best = min(pick, key=lambda o: cost_to(o[1], t['hand']).get(t['at'], 1e9))
        self.objectives.remove(best)
        t['obj'], t['goods'] = best, 0

    def price(self, city, good):
        return max(1, base_price(city, good) - self.sold[city, good])

    def sell(self, city, good):
        if self.a.saturate:
            self.sold[city, good] += 1

    def reserve(self, t):
        return 0 if t['goods'] else GOODS_PER * GOOD_PRICE

    def trade(self, t, need):
        """A trade turn in a town: goods, the card the next step needs, a guard for a careful team."""
        good, x, y = t['obj']
        if t['at'] == y and t['goods']:
            t['coins'] += t['goods'] * self.price(y, good) * PAY
            t['delivered'] += 1
            self.sell(y, good)
            self.new_objective(t)
        if t['at'] in CITIES and t['extra'] and self.price(t['at'], t['extra_good']) > GOOD_PRICE:
            p = self.price(t['at'], t['extra_good'])
            t['coins'] += t['extra'] * p
            t['traded'] += t['extra'] * (p - GOOD_PRICE)
            t['extra'] = 0
            self.sell(t['at'], t['extra_good'])
        good, x, y = t['obj']
        left = self.a.rounds - self.round + 1
        if t['at'] == x and not t['goods'] and MOVES[x][y] + 1 > left - 1:
            x = None                                    # no time to deliver: do not buy
        if t['at'] == x and not t['goods']:
            while t['coins'] < GOODS_PER * GOOD_PRICE and sum(t['hand'].values()):   # short of coins: sell cards
                self.pay(t, t['hand'].most_common(1)[0][0])
                t['coins'] += SELL_PRICE
        if t['at'] == x and not t['goods'] and t['coins'] >= GOODS_PER * GOOD_PRICE:
            t['coins'] -= GOODS_PER * GOOD_PRICE
            t['goods'] = GOODS_PER
            # More of the same good to sell at Y's market, keeping STUCK_PRICE for the road.
            if t['extra'] == 0 and self.price(y, good) > GOOD_PRICE:
                n = max(0, min(CAPACITY - GOODS_PER, (t['coins'] - STUCK_PRICE) // GOOD_PRICE))
                t['coins'] -= n * GOOD_PRICE
                t['extra'], t['extra_good'] = n, good
        if need and not self.buy(t, need, ANIMAL_PRICE):
            self.swap(t, need)
        at_risk = (t['goods'] or t['extra']) if self.a.loot == 'goods' else t['coins'] >= 10
        if (t['bot'] == 'careful' and t['at'] in CITIES and not t['guard'] and at_risk and left >= 3
                and t['coins'] - GUARD_PRICE >= self.reserve(t)):
            t['coins'] -= GUARD_PRICE
            t['spent'] += GUARD_PRICE
            t['guard'] = True

    def swap(self, t, need):
        """One swap a turn: the cards the team has most of for one random card from the stack."""
        rate = SWAP[kind(t['at'])]
        if not t['hand'][need]:
            spare = [c for c, n in t['hand'].most_common() if n > 0 and c not in (need, 'boat')]
            if not spare:
                return
            give, value = [], 0
            for c in spare:
                while t['hand'][c] - give.count(c) > 0 and value < rate:
                    give.append(c)
                    value += 1
            if value < rate:
                return
            for c in give:
                self.pay(t, c)
            card = self.draw()
            if card:
                t['hand'][card] += 1

    def turn(self, t):
        card = self.draw()
        if card:
            t['hand'][card] += 1
        if t['at'] in self.closed and not t['escorted']:
            t['waits'] += 1                             # held by the bandits until they move on (--caught hold)
            t['boxed'] += 1
            return
        good, x, y = t['obj']
        here = t['at']
        left = self.a.rounds - self.round + 1
        if not t['goods'] and MOVES[here][x] + MOVES[x][y] + 2 > left:
            # No time left to fetch and deliver: keep the coins safe in a town.
            if here in TOWNS:
                return
            x = y = min(TOWNS, key=lambda k: MOVES[here].get(k, 99))
        goal = y if t['goods'] else x
        at_goal_trade = here in TOWNS and ((here == x and not t['goods']) or (here == y and t['goods']))
        if at_goal_trade:
            self.trade(t, None)
            t['waits'] += here == x and not t['goods']     # could not pay for the goods
            return
        closed = self.closed_for(t)
        dist = cost_to(goal, t['hand'], closed)
        best = self.step(here, dist, closed)
        if closed:
            free = cost_to(goal, t['hand'])
            extra = dist.get(here, 1e9) - free.get(here, 1e9)
            # No way round, or the detour is longer than waiting for the bandits to move on.
            if dist.get(best, 1e9) >= 1e9 or best in closed or extra > 1 / MOVE_ODDS[self.a.bandits] + 1:
                t['boxed'] += 1                         # no way round: wait for the bandits to move on
                t['waits'] += 1
                if here in TOWNS:
                    self.trade(t, None)
                if self.a.escort and here in CITIES and not t['guard'] and t['coins'] - GUARD_PRICE >= self.reserve(t):
                    t['coins'] -= GUARD_PRICE           # hire a guard to walk past the bandits next turn
                    t['spent'] += GUARD_PRICE
                    t['guard'] = True
                return
            t['detours'] += extra > 1e-9                # the bandits' region costs this team turns: it goes round
        if LAND[here] != 'w' and self.boats_needed(here, dist, goal, closed) > t['hand']['boat']:
            # Not boats enough for the next crossing on the route: go by land, or wait in port for a boat.
            dist = cost_to(goal, t['hand'], closed | SEA)
            best = self.step(here, dist, closed | SEA)
            if dist.get(best, 1e9) >= 1e9:
                t['waits'] += 1
                if here in TOWNS:
                    self.trade(t, 'boat')
                return
        need = card_for(here, best)
        if need is None or t['hand'][need]:
            self.move(t, best, need)
        elif self.buy(t, need, STUCK_PRICE):
            self.move(t, best, need)
        elif here in TOWNS:
            self.trade(t, need)
        elif sum(t['hand'].values()) >= SWAP['road']:
            self.swap(t, need)
            t['waits'] += 1
        else:
            t['waits'] += 1

    def closed_for(self, t):
        """The bandits' roads, open to a team their guard walks past (--escort)."""
        return frozenset() if self.a.escort and (t['guard'] or t['escorted']) else self.closed

    def step(self, here, dist, closed):
        """The open neighbour nearest the goal."""
        return min(EDGES[here], key=lambda m: 1e9 if m in closed else dist.get(m, 1e9))

    def boats_needed(self, here, dist, goal, closed):
        """Boat cards the first crossing on the planned route costs: its sea spaces, or 1 with --voyage."""
        n, k = here, 0
        while n != goal and LAND[n] != 'w' and k < len(LAND):
            n, k = self.step(n, dist, closed), k + 1
        sea = 0
        while LAND[n] == 'w' and sea < len(SEA):
            n, sea = self.step(n, dist, closed), sea + 1
        return min(sea, 1) if VOYAGE else sea

    def trim(self, t):
        """Hand limit (--limit): discard down to it, the commonest cards first, boats last."""
        while self.a.limit and sum(t['hand'].values()) > self.a.limit:
            spare = [c for c, k in t['hand'].most_common() if k and c != 'boat'] or ['boat']
            self.pay(t, spare[0])

    def move(self, t, node, need):
        if need:
            self.pay(t, need)
        if t['at'] in TOWNS:
            t['from'] = t['at']
        if node in self.closed and self.a.escort and t['guard']:
            t['guard'], t['escorted'] = False, True     # the guard walks the team past; home at the next town
        if node in TOWNS:
            t['escorted'] = False
        t['at'] = node
        t['moves'] += 1
        t['sea'] += LAND[node] == 'w'

    def rob(self, t):
        """Half the goods (extra goods first), unless a guard takes the blow. Returns the goods taken."""
        if t['guard']:
            t['guard'] = False
            return 0
        if self.a.loot == 'coins':
            loss = t['coins'] // 2
            t['coins'] -= loss
            t['lost'] += loss
            return loss
        loss = (t['goods'] + t['extra']) // 2
        from_extra = min(loss, t['extra'])
        t['extra'] -= from_extra
        t['goods'] -= loss - from_extra
        t['lost'] += loss
        return loss

    def landing(self, t):
        """Where a caught team ends up (--caught): its last town, the nearer end of its road, or where it is."""
        if self.a.caught == 'back':
            return t['from']
        if self.a.caught == 'flee':
            return min(TOWNS, key=lambda k: (MOVES[t['at']].get(k, 99), k != t['from']))
        return t['at']

    def harm(self, region, t):
        """Turns a team loses if the bandits move to this region (caught + detour), plus goods it would lose."""
        good, x, y = t['obj']
        goal = y if t['goods'] else x
        caught = REGION.get(t['at']) == region and not t['escorted']
        now = min(cost_to(goal, t['hand'], self.closed_for(t)).get(t['at'], UNREACHABLE), UNREACHABLE)
        if caught and self.a.caught == 'hold':          # held until they move on, then the open road
            after = cost_to(goal, t['hand']).get(t['at'], UNREACHABLE) + 1 / MOVE_ODDS[self.a.bandits]
        else:
            closed = frozenset() if self.a.escort and t['guard'] else REGION_NODES[region]
            after = cost_to(goal, t['hand'], closed).get(self.landing(t) if caught else t['at'], UNREACHABLE)
        loss = (t['goods'] + t['extra']) // 2 if caught and not t['guard'] else 0
        return min(after, UNREACHABLE) - now + loss

    def place(self):
        """The team in last place sets the bandits where they hurt the others most, the leader counting double."""
        low = min(t['coins'] for t in self.teams)
        me = self.rng.choice([t for t in self.teams if t['coins'] == low])
        top = max(t['coins'] for t in self.teams)

        def score(r):
            return sum((2 if t['coins'] == top else 1) * self.harm(r, t) for t in self.teams if t is not me) \
                - 2 * self.harm(r, me)
        scores = {r: score(r) for r in B.REGIONS}
        best = max(scores.values())
        if best <= 0 or scores.get(self.camp) == best:
            return self.camp                            # nowhere hurts more: the bandits stay
        return self.rng.choice(sorted(r for r, v in scores.items() if v == best))

    def roam(self):
        """Region bandits: they hold one region; moving in, they catch every team on its roads."""
        mode, roll = self.a.bandits, self.rng.randint(1, 6)
        if mode == 'roam':
            region = roll
        elif mode == 'roam56':
            region = self.rng.randint(1, 6) if roll >= 5 else self.camp
        else:
            region = self.place() if roll >= (5 if mode == 'rival' else 6) else self.camp
        if region is None or region == self.camp:
            return
        self.camp, self.closed = region, REGION_NODES[region]
        self.strikes += 1
        for t in self.teams:
            if t['at'] in self.closed and not t['escorted']:
                self.rob(t)
                t['caught'] += 1
                t['at'] = self.landing(t)

    def bandits(self):
        if self.a.bandits in ROAMING:
            return self.roam()
        roll = self.rng.randint(1, 6)
        if self.a.bandits == 'track':
            self.track += roll == 6
            hit = self.track >= TRACK_STEPS
            if hit:
                self.track = 0
        else:
            hit = roll in STRIKE[self.a.bandits]
        if not hit:
            return
        self.strikes += 1
        for t in self.teams:
            if t['at'] not in TOWNS:
                self.rob(t)

    def play(self):
        for r in range(1, self.a.rounds + 1):
            self.round = r
            for t in self.teams:
                self.turn(t)
                self.trim(t)
            self.bandits()
            if r == 5:
                top = max(t['coins'] for t in self.teams)
                lead = [t['seat'] for t in self.teams if t['coins'] == top]
                self.leader5 = lead[0] if len(lead) == 1 else None
        return self.teams


def main():
    ap = argparse.ArgumentParser()
    for k, v in (('games', 1000), ('seed', 1000), ('teams', 4), ('rounds', 15), ('coins', 8), ('hand', 7), ('boats', 6), ('limit', 0)):
        ap.add_argument('--' + k, type=int, default=v)
    ap.add_argument('--bandits', default='six', choices=['none', 'six', 'fivesix', 'track', 'roam', 'roam56', 'rival', 'rival6'])
    ap.add_argument('--bots', default='greedy')
    ap.add_argument('--loot', default='coins', choices=['coins', 'goods'])
    ap.add_argument('--saturate', action='store_true')
    ap.add_argument('--voyage', action='store_true', help='one boat card pays a whole crossing')
    ap.add_argument('--escort', action='store_true', help='a guard walks a team past the bandits to the next town')
    ap.add_argument('--caught', default='back', choices=['back', 'flee', 'hold'],
                    help='after the robbery: back to the last town, flee to the nearest town, or held where they are')
    ap.add_argument('--line', action='store_true', help='one summary line')
    ap.add_argument('--label', default='')
    a = ap.parse_args()
    global VOYAGE
    VOYAGE = a.voyage
    rng = random.Random(a.seed)
    wins, firsts, firstwins = Counter(), Counter(), Counter()
    sums, gaps, leader5, leaders, strikes, ties = Counter(), [], 0, 0, 0, 0
    botwins, botseats = Counter(), Counter()
    for _ in range(a.games):
        g = Game(rng, a)
        teams = g.play()
        top = max(t['coins'] for t in teams)
        best = [t for t in teams if t['coins'] == top]
        ties += len(best) > 1
        w = rng.choice(best)
        wins[w['seat']] += 1
        firstwins[w['first'][1] + '>' + w['first'][2]] += 1
        botwins[w['bot']] += 1
        for t in teams:
            firsts[t['first'][1] + '>' + t['first'][2]] += 1
            botseats[t['bot']] += 1
            for k in ('coins', 'delivered', 'traded', 'waits', 'spent', 'lost', 'sea', 'moves', 'detours', 'boxed', 'caught'):
                sums[k] += t[k]
            sums['zero'] += t['delivered'] == 0
        gaps.append(top - min(t['coins'] for t in teams))
        if g.leader5 is not None:
            leaders += 1
            leader5 += g.leader5 == w['seat']
        strikes += g.strikes
    n = a.games * a.teams
    if a.line:
        seat = [100 * wins[i] / a.games for i in range(a.teams)]
        obj = [100 * firstwins[k] / firsts[k] for k in firsts]
        bot = ' '.join(f'{b} {100 * botwins[b] / botseats[b]:.0f}' for b in sorted(botseats)) if len(botseats) > 1 else ''
        print(f'{a.label:28} ties {100 * ties / a.games:3.0f}%  seats {min(seat):2.0f}-{max(seat):2.0f}  objectives {min(obj):2.0f}-{max(obj):2.0f}  '
              f'deliv {sums["delivered"] / n:.2f}  none {100 * sums["zero"] / n:2.0f}%  coins {sums["coins"] / n:4.1f}  gap {sum(gaps) / len(gaps):4.1f}  lost {sums["lost"] / n:3.1f}  '
              f'strikes {strikes / a.games:.1f}  caught {sums["caught"] / n:.2f}  detour {sums["detours"] / n:.1f}  boxed {sums["boxed"] / n:.1f}  r5-leader {100 * leader5 / max(1, leaders):2.0f}%  sea {100 * sums["sea"] / max(1, sums["moves"]):2.0f}%  {bot}')
        return
    print(f'v4 sim: {a.games} games, {a.teams} teams, {a.rounds} rounds, {a.coins} coins, {a.hand} cards, {a.boats} boats, bandits {a.bandits} ({a.loot}), saturate {a.saturate}, bots {a.bots}')
    print('  seat wins %:', ' '.join(f'{100 * wins[i] / a.games:.0f}' for i in range(a.teams)), f'(ties {100 * ties / a.games:.0f}%)')
    print(f'  per team: coins {sums["coins"] / n:.1f}, deliveries {sums["delivered"] / n:.2f}, market profit {sums["traded"] / n:.1f}, waits {sums["waits"] / n:.1f}, '
          f'spent on cards+guards {sums["spent"] / n:.1f}, lost to bandits {sums["lost"] / n:.1f}, moves by sea {100 * sums["sea"] / max(1, sums["moves"]):.0f}%')
    print(f'  strikes a game {strikes / a.games:.1f}; final gap {sum(gaps) / len(gaps):.1f}; sole leader after round 5 wins {100 * leader5 / max(1, leaders):.0f}% ({100 * leaders / a.games:.0f}% of games have one)')
    print('  win % by first objective (fair = ' + f'{100 / a.teams:.0f}):', ', '.join(f'{k} {100 * firstwins[k] / firsts[k]:.0f}' for k in sorted(firsts)))
    if len(botseats) > 1:
        print(f'  win % per seat by bot (fair = {100 / a.teams:.0f}):', ', '.join(f'{b} {100 * botwins[b] / botseats[b]:.0f}' for b in sorted(botseats)))


if __name__ == '__main__':
    main()
