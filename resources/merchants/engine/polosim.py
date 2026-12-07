"""Caravan v4 on the Polo board: persona bots play the draft rules (Bart, 2026-12-06). A design tool to settle rules and
numbers before PHP; not the game engine. Run from this folder:
  python3 polosim.py [--games N] [--seed S] [--bots han,traveller,eco,warlord,balanced] [--rounds 15] [--coins 10]
                     [--hand 7] [--row 4] [--draw 2] [--buy arrive|deal] [--own capitals|all]
                     [--market region|town|none] [--cappts 2] [--townpts 0] [--knight 3] [--tax 2] [--cap 0]
                     [--reward 123|1] [--robber 6] [--rob 50] [--robk 25] [--hide 1] [--bandits on|off] [--sell] [--log]

Draft rules (spec 2026-12-04-caravan-v4-playtest-rules-design.md); defaults are Bart's calls of 2026-12-06:
- Board: the towns, roads, sea lanes and Tigris ferry of places.py. A road is paid whole: 1 card of its land (horse,
  camel, donkey), 2 for a long road (build.road_cost). A sea lane is 1 boat; the ferry 1 boat, downstream only.
- Turn: every owned capital pays its card (INCOME), 1 card comes blind, then take --draw - 1 more, each one of --row
  face up or blind (Ticket to Ride), then MOVE or DEAL, never both (bots; players at the table do both, in any order: play.py).
  MOVE: travel as many roads as your cards pay, stopping where you want. Entering a town another team owns costs a tax
  of --tax coins to its owner. Arriving at your objective's city with the cargo delivers it at once. --buy arrive:
  goods are bought on arrival and the team stops there (--buy deal: buying is a DEAL).
  DEAL (in your town, all in one turn): buy goods, buy special cards (cities only), take the town with knights,
  fortify one of your towns, buy a missing transport card for STUCK coins (taken from the stack, never made).
- Goods: glass, silk, spices, jade, each its own price (VALUE) and pay at the goal (PAY). Only the producer restocks
  (PRODUCERS); a delivered good stays in the city and can be bought there, but does not restock. You may not buy your
  cargo in its own goal city.
- Objective: a cargo of 2 or 3 goods to a city, paid PAY a good. A team that cannot pay for its cargo may give the
  objective up in a DEAL and pick a new one from the top 3 (it keeps the goods it carries). The first team picks from
  the top 3, the rest draw blind; after a delivery a team picks its next from the top 3.
- Special cards, bought for --knight coins from 3 face up: knight (one card, also army), fortify, free passage over
  mountains, steppe or desert (pays one whole road of that land). Rewards: 1, 2, then 3 special cards for the 1st,
  2nd and 3rd delivery (--reward 1: always 1).
- Owning: --own capitals (only the 8 region capitals) or all towns. 1 knight takes an unclaimed one, 2 one another team
  owns, 3 if it is fortified (a takeover breaks the fort). --cap N: at most N a team (0 = no limit).
- Market: --market region: a team buying goods anywhere in a region pays the region capital's owner instead of the
  bank; town: only in the producing town itself, when owned; none: always the bank.
- Robber (Bart, 2026-12-07: knowing where the bandits strike let you stop one town short): every --robber rounds,
  at the end of the round, the robber robs every team that is not in a town someone owns: --rob % of its coins, --robk %
  with a knight (the knight stays). Hiding in a rival's town costs its tax, unless paid on entry that round. Bots hide
  (--hide 1). Tax 2 rather than 3: owners gain without sinking the traveller (600 games, 2026-12-07).
  --robber 0: the old bandits instead, a known region every round (--bandits on).
- --sell: a city buys spare transport cards for 1 coin (Bart's v3 rule), so a broke team gets going again.
- Score: coins after the last round, plus --cappts for every capital you own and --townpts for any other town.

Personas (Bart: "the Han bot, the traveller, the eco oriented one"):
- traveller: delivers, shortest routes, picks the shortest objective, buys nothing but goods.
- eco: best coins per turn: profit-per-turn objectives, routes round other teams' towns (tax), a knight as guard when
  its cargo is worth it, free passage cards.
- han: owns towns: buys up to 3 knights, claims busy towns and capitals near it, fortifies its capitals, does
  objectives in between.
- warlord: takes other teams' towns (the leader's first, capitals first) with up to 4 knights.
- balanced: delivers; holds one knight, claims the city it stands in when it can.
"""
import argparse
import heapq
import random
import statistics
from collections import Counter, defaultdict, deque

try:
    from PIL import Image
    import build
except ImportError:          # the web server has no Pillow or numpy: the board comes baked (bake.py -> boarddata.json)
    Image = build = None
from places import LAND_FIX, RIVER, ROADS, SEA, TOWNS

ANIMAL = {'steppe': 'horse', 'desert': 'camel', 'mountains': 'donkey', 'water': 'boat'}
PASS = {'mountains': 'pass_mountains', 'steppe': 'pass_steppe', 'desert': 'pass_desert'}
# Bart 2026-12-07: "Owning a capital gives you the transport card associated with the capital for free" ("Venice is the
# city of the seas"), "distributed evenly": two capitals a kind.
INCOME = {'venice': 'boat', 'hormuz': 'boat', 'konya': 'donkey', 'isfahan': 'donkey',
          'damascus': 'camel', 'baghdad': 'camel', 'constantinople': 'horse', 'tabriz': 'horse'}
STACK = {'horse': 18, 'camel': 14, 'donkey': 30, 'boat': 18}   # Bart 12-06: "too many horses, not many donkeys"; mountains are 42% of road cards (400 sims: stuck 19.5 > 18.9%)
# Bart 2026-12-07: free passages "very strong", fewer of them; the Thief takes 1 card blind from a rival's hand
SPECIALS = Counter({'knight': 15, 'fortify': 6, 'pass_mountains': 2, 'pass_steppe': 2, 'pass_desert': 2, 'thief': 3,
                    'saboteur': 3})   # Bart 2026-12-07: the Saboteur blocks a road with the one tile until a knight clears it
VALUE = {'glass': 1, 'silk': 2, 'spices': 2, 'jade': 3}                # draft buying price, by rarity
PAY = {'glass': 3, 'silk': 5, 'spices': 6, 'jade': 8}                  # draft, paid a good on delivery
PRODUCERS = {'venice': ('glass', 3, 1), 'damascus': ('glass', 3, 1),        # Bart 12-07: no glass in Aleppo
             'yazd': ('silk', 3, 1), 'isfahan': ('silk', 3, 1), 'hormuz': ('spices', 4, 2),
             'tabriz': ('jade', 2, 1)}                                 # good, stock, restock a round (draft)
REGIONS = {'venice': ['venice', 'ragusa', 'modon'],
           'constantinople': ['constantinople', 'thessalonica', 'negroponte', 'sinope'],
           'konya': ['konya', 'kayseri'], 'damascus': ['damascus', 'aleppo'],     # Bart 12-07: Aleppo a normal city
           'tabriz': ['tabriz', 'trebizond'], 'baghdad': ['baghdad', 'mosul', 'basra', 'hamadan'],
           'isfahan': ['isfahan', 'yazd'], 'hormuz': ['hormuz', 'kerman', 'shiraz', 'kish']}
REGION_OF = {t: cap for cap, ts in REGIONS.items() for t in ts}
STARTS = ['venice', 'constantinople', 'damascus', 'baghdad', 'hormuz']             # --start random (the old rule)
HOMES = [k for k in REGIONS if k in PRODUCERS]       # capitals that make a good: venice, aleppo, tabriz, isfahan, hormuz
CITIES = [k for k, v in TOWNS.items() if v[3] == 'city']
SROW, STUCK = 3, 2
SELL = 1          # coins any city pays for a spare transport card (Bart, 2026-12-06: the way out of going broke)
PREF = {'han': ['knight', 'fortify', 'saboteur', 'thief', 'pass_mountains', 'pass_steppe', 'pass_desert'],
        'warlord': ['knight', 'saboteur', 'thief', 'fortify', 'pass_mountains', 'pass_steppe', 'pass_desert'],
        'balanced': ['knight', 'pass_mountains', 'pass_steppe', 'pass_desert', 'thief', 'saboteur', 'fortify'],
        'eco': ['pass_mountains', 'pass_steppe', 'pass_desert', 'thief', 'knight', 'saboteur', 'fortify'],
        'traveller': ['pass_mountains', 'pass_steppe', 'pass_desert', 'thief', 'knight', 'saboteur', 'fortify']}
assert set(REGION_OF) == set(TOWNS), set(TOWNS) ^ set(REGION_OF)


def baked() -> dict:
    import json
    from pathlib import Path
    return json.loads((Path(__file__).parent / 'boarddata.json').read_text())


def board() -> dict:
    """town -> [(to, land, cards)]"""
    if build is None:
        return {k: [tuple(e) for e in v] for k, v in baked()['edges'].items()}
    at = build.town_xy()
    im = Image.open(build.HERE / 'map.webp').convert('RGB')
    hsv = im.convert('HSV')
    edges = defaultdict(list)
    for (a, b, _), (_, line) in zip(ROADS, build.links(ROADS, at, 'road')):
        lands = LAND_FIX.get((a, b)) or [build.land_at(im, hsv, x, y) for x, y in build.spaces_on(line)]
        cost = build.road_cost(lands)
        edges[a].append((b, cost[0], len(cost)))
        edges[b].append((a, cost[0], len(cost)))
    for a, b, _ in SEA:
        edges[a].append((b, 'water', 1))
        edges[b].append((a, 'water', 1))
    for a, b, _ in RIVER:
        edges[a].append((b, 'water', 1))                               # downstream only
    return dict(edges)


EDGES = board()


def dijkstra(src: str, extra=lambda to: 0, block: frozenset | None = None) -> tuple:
    dist, prev, q = {src: 0}, {}, [(0, src)]
    while q:
        d, u = heapq.heappop(q)
        if d > dist[u]:
            continue
        for v, land, n in EDGES[u]:
            if block and u in block and v in block:      # the saboteur's road
                continue
            nd = d + n + extra(v)
            if nd < dist.get(v, 1e9):
                dist[v], prev[v] = nd, (u, land, n)
                heapq.heappush(q, (nd, v))
    return dist, prev


DIST = {t: dijkstra(t)[0] for t in TOWNS}


def traffic() -> dict:
    """How often a town lies on a shortest producer-to-city trip: busy towns earn tax."""
    hits = Counter()
    for p in PRODUCERS:
        _, prev = dijkstra(p)
        for c in CITIES:
            x = c
            while x != p and x in prev:
                hits[x] += 1
                x = prev[x][0]
    top = max(hits.values())
    return {t: hits[t] / top + (1.0 if t in REGIONS else 0.0) for t in TOWNS}


WORTH = traffic()


def make_objectives(rng: random.Random, n: int = 40) -> deque:
    out = deque()
    while len(out) < n:
        dest = rng.choice(CITIES)
        kinds = rng.sample(list(VALUE), rng.choice((1, 2)))
        cargo = Counter(kinds[i % len(kinds)] for i in range(rng.choice((2, 3))))
        if PRODUCERS.get(dest, (None,))[0] in cargo:
            continue
        out.append((dest, cargo))
    return out


def reach(obj: tuple) -> int:
    """Cards from the nearest market of the farthest good to the goal city: how far the objective sends you."""
    dest, cargo = obj
    return max(min(DIST[p][dest] for p, v in PRODUCERS.items() if v[0] == g and p != dest) for g in cargo)


def obj_pay(obj: tuple, far: int) -> int:
    """Goods pay plus far coins for every card of reach: a long trip pays more (Bart, 2026-12-06: Venice was never
    worth the trip)."""
    return sum(PAY[g] * n for g, n in obj[1].items()) + far * reach(obj)


def obj_len(start: str, obj: tuple) -> int:
    pos, total = start, 0
    for g in obj[1]:
        p = min((s for s, v in PRODUCERS.items() if v[0] == g), key=lambda s: DIST[pos][s])
        total, pos = total + DIST[pos][p], p
    return total + DIST[pos][obj[0]]


class Team:
    def __init__(self, i: int, persona: str):
        self.i, self.persona = i, persona
        self.town, self.coins, self.deliveries = None, 0, 0
        self.objs = []              # Bart, 2026-12-07: everyone holds 2 objectives; bots work on the first, deliver either
        self.hand, self.spec, self.carry, self.st = Counter(), Counter(), Counter(), Counter()
        self.taxed_at = None
        self.free = set()           # lands a pass card opened this turn: their roads cost nothing until the turn ends

    @property
    def obj(self):
        """The objective a bot works on (the first held)."""
        return self.objs[0] if self.objs else None

    @obj.setter
    def obj(self, o):
        self.objs[0:1] = [o] if o else []

    def __setstate__(self, d):      # games saved before 2026-12-07 held one objective in 'obj'
        if 'objs' not in d:
            o = d.pop('obj', None)
            d['objs'] = [o] if o else []
        self.__dict__.update(d)


class Game:
    def __init__(self, personas: list, rng: random.Random, opt):
        self.rng, self.opt, self.log = rng, opt, []
        self.teams = [Team(i, p) for i, p in enumerate(personas)]
        self.stack = [c for c, n in STACK.items() for _ in range(n)]
        self.sdeck = [c for c, n in SPECIALS.items() for _ in range(n)]
        rng.shuffle(self.stack)
        rng.shuffle(self.sdeck)
        self.discard, self.sdiscard, self.row, self.srow = [], [], [], []
        self.stock = {t: Counter() for t in TOWNS}
        for t, (g, mx, _) in PRODUCERS.items():
            self.stock[t][g] = mx
        self.owner, self.fort = {}, set()
        self.block = None           # the road (frozenset of its two towns) the one saboteur tile closes
        self.objs = make_objectives(rng)
        self.bank_in = self.bank_out = 0
        self.strike = [rng.choice(list(REGIONS)) for _ in range(opt.rounds)]
        for t in self.teams:
            t.coins = opt.coins
            for _ in range(opt.hand):
                t.hand[self.draw()] += 1
        self.refill()
        if opt.start == 'venice':
            self.start_venice()
        elif opt.start == 'home':
            self.free = list(HOMES)
            self.home_objs = {h: self.home_obj(h) for h in HOMES}
            self.settle_homes()
        else:
            for k, (t, s) in enumerate(zip(self.teams, rng.sample(STARTS, len(self.teams)))):
                t.town = s
                t.obj = self.pick_obj(t, 3 if k == 0 else 1)

    def start_venice(self):
        """Bart, 2026-12-06: "We need All players to start in Venice". Nobody owns Venice. Bart, 2026-12-07: "the first
        player took all the glass. so that's super unfair. everyone starts with glass": one glass each in the bag, so
        nobody races for Venice's stock. The objectives: start_draft."""
        for t in self.teams:
            t.town = 'venice'
            t.carry['glass'] += 1
        self.start_draft()

    # Bart, 2026-12-07: "you get dealt 2 objective cards - first picks first and last card. like catan. so it's more
    # equal". 2 per team lie open; the teams take one each in turn and back again (1 2 3 3 2 1), as Catan's settlements.
    def start_draft(self):
        n = len(self.teams)
        self.pool = self.draw_objs(self.teams[0], 2 * n)
        self.draft = list(range(n)) + list(range(n))[::-1]
        self.run_draft()

    def run_draft(self):
        """Picks until a player has to choose (draft_pick gives None, play.py) or the row is empty."""
        while self.draft and self.pool:
            t = self.teams[self.draft[0]]
            o = self.draft_pick(t)
            if o is None:
                return
            self.drafted(t, o)
        self.objs.extend(self.pool)
        self.pool, self.draft = [], []

    def draft_pick(self, t: Team):
        return self.best_obj(t, self.pool)

    def drafted(self, t: Team, o: tuple):
        self.pool.remove(o)
        t.objs.append(o)
        self.draft.pop(0)

    # homes (Bart, 2026-12-06): each team starts in a capital that makes a good, owns it, and carries that good -------
    def home_obj(self, home: str) -> tuple:
        """The first trip: about 10 coins of the home's good to a city 5-8 cards away (start in Venice: glass to
        Tabriz). Fewer of a dear good, so no home starts richer."""
        g = PRODUCERS[home][0]
        far = [c for c in CITIES if 5 <= DIST[home][c] <= 8 and PRODUCERS.get(c, (None,))[0] != g]
        return self.rng.choice(far), Counter({g: max(1, round(10 / PAY[g]))})

    def settle_homes(self):
        for t in self.teams:
            if t.town is None:
                self.settle(t, self.choose_home(t))

    def choose_home(self, t: Team) -> str:
        return self.rng.choice(self.free)

    def settle(self, t: Team, home: str):
        """Own the home, take its good from its market, and set off on the first trip."""
        self.free.remove(home)
        t.town, t.home, t.obj = home, home, self.home_objs[home]
        self.owner[home] = t.i
        t.carry += t.obj[1]
        for g, n in t.obj[1].items():
            self.stock[home][g] = max(0, self.stock[home][g] - n)

    # cards -----------------------------------------------------------------------------------------------------------
    def draw(self):
        if not self.stack:
            self.stack, self.discard = self.discard, []
            self.rng.shuffle(self.stack)
        return self.stack.pop() if self.stack else None

    def sdraw(self):
        if not self.sdeck:
            self.sdeck, self.sdiscard = self.sdiscard, []
            self.rng.shuffle(self.sdeck)
        return self.sdeck.pop() if self.sdeck else None

    def refill(self):
        while len(self.row) < self.opt.row and (c := self.draw()):
            self.row.append(c)
        while len(self.srow) < SROW and (c := self.sdraw()):
            self.srow.append(c)

    def take_special(self, t: Team, card: str):
        self.srow.remove(card)
        t.spec[card] += 1
        self.refill()

    def spend_special(self, t: Team, card: str, n: int = 1):
        t.spec[card] -= n
        self.sdiscard += [card] * n

    def thieve(self, t: Team, v: Team | None = None):
        """The Thief card: 1 transport card drawn blind from a rival's hand (bots rob the fullest hand). (victim, card) or None."""
        if v is None:
            rich = [x for x in self.teams if x is not t and sum(x.hand.values())]
            if not rich:
                return None
            v = max(rich, key=lambda x: (sum(x.hand.values()), self.rng.random()))
        card = self.rng.choice(sorted(v.hand.elements()))
        v.hand[card] -= 1
        t.hand[card] += 1
        self.spend_special(t, 'thief')
        t.st['thefts'] += 1
        return v, card

    def sabotage(self, t: Team, road: frozenset | None = None):
        """The Saboteur card moves the one tile onto a road. Bots block the next road of the leading rival."""
        if road is None:
            for r in sorted((x for x in self.teams if x is not t), key=self.score, reverse=True):
                legs = r.obj and self.route(r, self.goal(r))
                if legs and frozenset((r.town, legs[0][0])) != self.block:
                    road = frozenset((r.town, legs[0][0]))
                    break
            else:
                return None
        self.spend_special(t, 'saboteur')
        self.block = road
        t.st['sabotage'] += 1
        return road

    def clear(self, t: Team):
        """A knight card takes the saboteur's tile off the road."""
        self.spend_special(t, 'knight')
        road, self.block = self.block, None
        t.st['cleared'] += 1
        return road

    def buy_card(self, t: Team, animal: str) -> bool:
        """A stuck team buys the card from the stack (or the discards): never out of nothing."""
        for pile in (self.row, self.stack, self.discard):
            if animal in pile and t.coins >= STUCK:
                pile.remove(animal)
                t.hand[animal] += 1
                t.coins -= STUCK
                self.bank_in += STUCK
                t.st['cards_bought'] += 1
                return True
        return False

    # planning --------------------------------------------------------------------------------------------------------
    def route(self, t: Team, goal: str, blocked: bool = True) -> list:
        rival = (lambda v: self.opt.tax if self.owner.get(v, t.i) != t.i else 0) if t.persona == 'eco' else (lambda v: 0)
        _, prev = dijkstra(t.town, rival, self.block if blocked else None)
        legs, x = [], goal
        while x != t.town and x in prev:
            u, land, n = prev[x]
            legs.append((x, land, n))
            x = u
        return legs[::-1]

    def missing(self, t: Team) -> Counter:
        return t.obj[1] - t.carry

    def goods_due(self, t: Team) -> int:
        return sum(VALUE[g] * n for g, n in self.missing(t).items())

    def objective_goal(self, t: Team) -> str:
        need = self.missing(t)
        if not need:
            return t.obj[0]
        can = [g for g in need if VALUE[g] <= t.coins]
        if not can:
            return t.town                                              # broke: DEAL gives the objective up
        stocked = [x for x in TOWNS if x != t.obj[0] and any(self.stock[x][g] for g in can)]
        if stocked:
            return min(stocked, key=lambda x: DIST[t.town][x])
        return min((s for s, v in PRODUCERS.items() if v[0] in can), key=lambda s: DIST[t.town][s])

    def ownable(self, town: str) -> bool:
        return self.opt.own == 'all' or town in REGIONS

    def market_owner(self, town: str):
        if self.opt.market == 'region':
            return self.owner.get(REGION_OF[town])
        if self.opt.market == 'town' and town in PRODUCERS:
            return self.owner.get(town)
        return None

    def may_claim(self, t: Team) -> bool:
        return not self.opt.cap or sum(1 for o in self.owner.values() if o == t.i) < self.opt.cap

    def needed(self, town: str) -> int:
        return 1 if town not in self.owner else 2 + (town in self.fort)

    def leader(self) -> int:
        return max(self.teams, key=lambda x: x.coins).i

    def worth(self, town: str) -> float:
        if self.opt.market == 'region':
            return WORTH[town] + sum(1.0 for x in REGIONS.get(town, []) if x in PRODUCERS)
        return WORTH[town] + (1.0 if self.opt.market == 'town' and town in PRODUCERS else 0.0)

    def nearest_city(self, t: Team, within: int):
        c = min(CITIES, key=lambda x: DIST[t.town][x])
        return c if DIST[t.town][c] <= within else None

    def conquest_goal(self, t: Team):
        k, p = t.spec['knight'], t.persona
        free = [x for x in TOWNS if x not in self.owner and self.ownable(x) and self.may_claim(t)]
        if p == 'han':
            near = [x for x in free if DIST[t.town][x] <= 4]
            if k and near:
                return max(near, key=lambda x: self.worth(x) / (DIST[t.town][x] + 1))
            if not k and 'knight' in self.srow and t.coins >= self.opt.knight + self.goods_due(t):
                return self.nearest_city(t, 3)
        if p == 'warlord':
            lead = self.leader()
            rivals = [x for x, o in self.owner.items() if o != t.i and self.needed(x) <= k and DIST[t.town][x] <= 5]
            if rivals and self.may_claim(t):
                return min(rivals, key=lambda x: (self.owner[x] != lead, x not in REGIONS, DIST[t.town][x]))
            near = [x for x in free if DIST[t.town][x] <= 3]
            if k and near:
                return min(near, key=lambda x: DIST[t.town][x])
            if k < 2 and 'knight' in self.srow and t.coins >= 2 * self.opt.knight + self.goods_due(t):
                return self.nearest_city(t, 3)
        return None

    def goal(self, t: Team) -> str:
        if t.persona in ('han', 'warlord'):
            g = self.conquest_goal(t)
            if g:
                return g
        return self.objective_goal(t)

    def draw_objs(self, t: Team, k: int) -> list:
        """k objectives off the deck, never one for the city the team stands in (Bart, 2026-12-06: an objective was
        dealt in Trebizond for Trebizond); those go back under the deck."""
        out, skipped = [], []
        while len(out) < k and self.objs:
            o = self.objs.popleft()
            (skipped if o[0] == t.town else out).append(o)
        self.objs.extend(skipped)
        return out

    def pick_obj(self, t: Team, k: int) -> tuple:
        """One of k new objectives; the rest go under the deck (and so does the one it replaces: the caller's job)."""
        cands = self.draw_objs(t, k)
        best = self.best_obj(t, cands)
        cands.remove(best)
        self.objs.extend(cands)
        return best

    def best_obj(self, t: Team, cands: list) -> tuple:
        def score(o):
            length = obj_len(t.town, o)
            return -length if t.persona == 'traveller' else (obj_pay(o, self.opt.far) - sum(VALUE[g] * n for g, n in o[1].items())) / (length + 2)
        return max(cands, key=score)

    def swap_obj(self, t: Team, old: tuple):
        """Delivered or given up: under the deck, and a new one in its place (None from pick_obj: a player picks)."""
        t.objs.remove(old)
        self.objs.append(old)
        new = self.pick_obj(t, 3)
        if new:
            t.objs.append(new)

    # actions ---------------------------------------------------------------------------------------------------------
    def can_pay(self, t: Team, land: str, n: int) -> bool:
        return land in t.free or (land in PASS and t.spec[PASS[land]] > 0) or t.hand[ANIMAL[land]] >= n

    def pay(self, t: Team, land: str, n: int) -> bool:
        animal = ANIMAL[land]
        if land in t.free:
            return True
        if land in PASS and t.spec[PASS[land]] and (n == 2 or t.hand[animal] < n):
            self.spend_special(t, PASS[land])
            t.st['passages'] += 1
            t.free.add(land)        # Bart 2026-12-07: a pass card is "1 turn free travel" through its land
            return True
        if t.hand[animal] < n:
            return False
        t.hand[animal] -= n
        self.discard += [animal] * n
        return True

    def income(self, t: Team) -> list:
        """The start of a turn: every capital t owns pays its card (INCOME), from the stack or the discard pile."""
        got = []
        for town in sorted(k for k, o in self.owner.items() if o == t.i and k in INCOME):
            a = INCOME[town]
            pile = next((p for p in (self.stack, self.discard) if a in p), None)
            if pile is not None:          # every card of that kind in a hand or the open row: nothing this turn
                pile.remove(a)
                t.hand[a] += 1
                got.append((town, a))
        return got

    def blind(self, t: Team):
        """Bart 2026-12-07: "you receive 1 closed transport card automatically in the beginning of the turn"."""
        c = self.draw()
        if c:
            t.hand[c] += 1
        return c

    def pick_card(self, t: Team):
        self.blind(t)
        for _ in range(self.opt.draw - 1):    # "and 1 you can pick"
            self.pick_one(t)

    def spare(self, t: Team) -> Counter:
        """Cards the route to the goal does not need."""
        want = Counter()
        for _, land, n in self.route(t, self.goal(t)):
            want[ANIMAL[land]] += n
        return t.hand - want

    def pick_one(self, t: Team):
        legs = self.route(t, self.goal(t))
        want = Counter()
        for _, land, n in legs:
            want[ANIMAL[land]] += n
        want -= t.hand
        face = [c for c in self.row if want[c] > 0]
        if face:
            c = max(face, key=lambda c: want[c])
            self.row.remove(c)
        else:
            c = self.draw()
        if c:
            t.hand[c] += 1
        self.refill()

    def enter(self, t: Team, to: str) -> int:
        """Arrive in a town; another team's town costs a tax to its owner. Returns the tax paid."""
        t.town = to
        o = self.owner.get(to)
        if o is None or o == t.i:
            return 0
        tax = min(self.opt.tax, t.coins)
        if tax:
            t.taxed_at = to
        t.coins -= tax
        self.teams[o].coins += tax
        t.st['tax_paid'] += tax
        self.teams[o].st['tax_got'] += tax
        return tax

    def move(self, t: Team, legs: list, goal: str):
        for to, land, n in legs:
            if not self.pay(t, land, n):
                break
            self.enter(t, to)
            if self.deliver(t):
                break
            if self.opt.buy == 'arrive' and self.buy_goods(t):
                break
            if to == goal:
                break

    def ready(self, t: Team):
        """An objective of t's that this town takes now: its city, all its goods in the bag."""
        return next((o for o in t.objs if o[0] == t.town and not o[1] - t.carry), None)

    def deliver(self, t: Team) -> bool:
        o = self.ready(t)
        if o is None:
            return False
        dest, cargo = o
        pay = obj_pay(o, self.opt.far)
        t.coins += pay
        self.bank_out += pay
        t.carry -= cargo
        self.stock[dest] += cargo
        t.deliveries += 1
        self.reward(t, min(t.deliveries, 3) if self.opt.reward == '123' else 1)
        self.swap_obj(t, o)
        self.log.append(f'  {t.persona} delivers to {dest} for {pay}')
        return True

    def reward(self, t: Team, n: int):
        """n special cards from the face-up row for a delivery."""
        for _ in range(n):
            pick = next((c for c in PREF[t.persona] if c in self.srow), None)
            if pick:
                self.take_special(t, pick)

    def pay_market(self, t: Team, amount: int):
        """Goods are paid to the region capital's owner (market rule), else to the bank."""
        t.coins -= amount
        o = self.market_owner(t.town)
        if o is not None and o != t.i:
            self.teams[o].coins += amount
            self.teams[o].st['market_got'] += amount
        else:
            self.bank_in += amount

    def buy_goods(self, t: Team) -> int:
        bought = 0
        if t.town == t.obj[0]:
            return 0
        for g, n in self.missing(t).items():
            k = min(n, self.stock[t.town][g], t.coins // VALUE[g])
            if k:
                self.stock[t.town][g] -= k
                t.carry[g] += k
                self.pay_market(t, k * VALUE[g])
                bought += k
        return bought

    def shop(self, t: Team):
        if TOWNS[t.town][3] != 'city':
            return
        price, p = self.opt.knight, t.persona
        goods_due = sum(VALUE[g] * n for g, n in self.missing(t).items())
        cargo_worth = obj_pay(t.obj, self.opt.far)

        def want(card: str) -> bool:
            if card == 'knight':
                spare = t.coins >= price + goods_due                   # bots keep the money for their cargo
                return {'han': t.spec['knight'] < 3 and spare, 'warlord': t.spec['knight'] < 4 and spare,
                        'balanced': not t.spec['knight'] and t.coins >= price + goods_due,
                        'eco': not t.spec['knight'] and cargo_worth >= 8 and t.coins >= price + goods_due}.get(p, False)
            if card == 'fortify':
                return p in ('han', 'warlord') and any(o == t.i and x in REGIONS and x not in self.fort
                                                        for x, o in self.owner.items())
            if card not in PASS.values():              # thief, saboteur
                return p == 'warlord' and not t.spec[card] and t.coins >= price + goods_due
            if p == 'eco' and t.coins >= price + goods_due + 2:
                land = next(l for l, c in PASS.items() if c == card)
                return any(l == land and n == 2 for _, l, n in self.route(t, self.objective_goal(t)))
            return False
        while t.coins >= price and (c := next((c for c in self.srow if want(c)), None)):
            t.coins -= price
            self.bank_in += price
            t.st['knights_bought' if c == 'knight' else 'specials_bought'] += 1
            self.take_special(t, c)

    def conquer(self, t: Team):
        town, p, o = t.town, t.persona, self.owner.get(t.town)
        if o == t.i or not self.ownable(town) or not self.may_claim(t):
            return
        need = self.needed(town)
        ok = {'han': o is None or (town in REGIONS and t.spec['knight'] >= need),
              'warlord': True,
              'balanced': o is None and TOWNS[town][3] == 'city'}.get(p, False)
        if not ok or t.spec['knight'] < need:
            return
        self.take_town(t, town)

    def take_town(self, t: Team, town: str):
        """Spend the knights the town needs (1, 2, 3 if fortified) and own it; a takeover breaks the fort."""
        o = self.owner.get(town)
        self.spend_special(t, 'knight', self.needed(town))
        self.owner[town] = t.i
        self.fort.discard(town)
        if o is None:
            t.st['claims'] += 1
        else:
            t.st['takeovers'] += 1
            self.teams[o].st['towns_lost'] += 1
        self.log.append(f'  {t.persona} takes {town}' + (f' from {self.teams[o].persona}' if o is not None else ''))

    def fortify(self, t: Team):
        if not t.spec['fortify'] or t.persona not in ('han', 'warlord', 'balanced'):
            return
        mine = [x for x, o in self.owner.items() if o == t.i and x not in self.fort]
        if mine:
            self.fort.add(max(mine, key=lambda x: self.worth(x)))
            self.spend_special(t, 'fortify')
            t.st['forts'] += 1

    def deal(self, t: Team, stuck=None):
        cheapest = min((VALUE[g] for g in self.missing(t)), default=0)
        if self.opt.sell and t.coins < cheapest and TOWNS[t.town][3] == 'city':
            spare = self.spare(t)
            for c in list(spare.elements())[:cheapest - t.coins]:
                t.hand[c] -= 1
                self.discard.append(c)
                t.coins += SELL
                self.bank_out += SELL
                t.st['cards_sold'] += 1
        if t.coins < cheapest:
            self.swap_obj(t, t.obj)
            t.st['dropped'] += 1
        self.buy_goods(t)
        self.shop(t)
        self.conquer(t)
        self.fortify(t)
        if stuck:
            _, land, n = stuck
            for _ in range(n - t.hand[ANIMAL[land]]):
                if not self.buy_card(t, ANIMAL[land]):
                    break

    def turn(self, t: Team):
        t.free = set()
        self.deliver(t)
        self.income(t)
        self.pick_card(t)
        if t.spec['thief']:
            self.thieve(t)
        if t.spec['saboteur']:
            self.sabotage(t)
        hide = self.hide_legs(t)
        if hide is not None:            # the robber's round: get into an owned town, or stay in one and trade
            for to, land, n in hide:
                self.pay(t, land, n)
                self.enter(t, to)
                self.deliver(t)
            if not hide:
                self.deal(t)
            t.st['hide_moves'] += bool(hide)
            return
        goal = self.goal(t)
        if goal == t.town or t.coins < min((VALUE[g] for g in self.missing(t)), default=0):
            self.deal(t)
            return
        legs = self.route(t, goal)
        if self.block and t.town in self.block and t.spec['knight']:
            way = self.route(t, goal, blocked=False)
            if way and way[0][0] in self.block and (not legs or sum(n for *_, n in legs) > sum(n for *_, n in way) + 2):
                self.clear(t)           # a knight opens the road; it costs this turn's travel
                self.deal(t)
                return
        if legs and self.can_pay(t, legs[0][1], legs[0][2]):
            self.move(t, legs, goal)
        else:
            self.deal(t, legs[0] if legs else None)

    def round_end(self):
        if self.opt.robber:
            if self.robber_round():
                self.robber()
        elif self.opt.bandits == 'on':
            self.bandits(self.rnd)

    def robber_round(self) -> bool:
        """Does the robber come at the end of this round (rounds 6 and 12 with --robber 6)?"""
        return bool(self.opt.robber) and (self.rnd + 1) % self.opt.robber == 0

    def rob_loss(self, t: Team) -> int:
        return t.coins * (self.opt.robk if t.spec['knight'] else self.opt.rob) // 100

    def robber(self):
        """Everyone outside an owned town is robbed; hiding in a rival's town costs its tax, unless paid on entry."""
        for t in self.teams:
            o = self.owner.get(t.town)
            if o is None:
                lose = self.rob_loss(t)
                t.coins -= lose
                self.bank_in += lose
                t.st['robbed'] += lose
                continue
            t.st['hid'] += 1
            if o != t.i and t.taxed_at != t.town:
                tax = min(self.opt.tax, t.coins)
                t.coins -= tax
                self.teams[o].coins += tax
                t.st['tax_paid'] += tax
                self.teams[o].st['tax_got'] += tax

    def affordable(self, t: Team, legs: list) -> bool:
        """Can this turn's cards (and free passages) pay every road of the way?"""
        hand, spec, free = Counter(t.hand), Counter(t.spec), set(t.free)
        for _, land, n in legs:
            a = ANIMAL[land]
            if land in free:
                continue
            if land in PASS and spec[PASS[land]] and (n == 2 or hand[a] < n):
                spec[PASS[land]] -= 1
                free.add(land)
            elif hand[a] >= n:
                hand[a] -= n
            else:
                return False
        return True

    def hide_legs(self, t: Team):
        """In the robber's round: the nearest owned town this turn's cards reach, if hiding beats being robbed.
        [] when already hidden, None when not hiding."""
        if not (self.opt.hide and self.robber_round()):
            return None
        if t.town in self.owner:
            return []
        if self.rob_loss(t) <= self.opt.tax:
            return None
        dist, prev = dijkstra(t.town, block=self.block)
        best = None
        for x in self.owner:
            legs, y = [], x
            while y != t.town and y in prev:
                u, land, n = prev[y]
                legs.append((y, land, n))
                y = u
            if legs and self.affordable(t, legs[::-1]) and (best is None or dist[x] < dist[best[-1][0]]):
                best = legs[::-1]
        return best

    def bandits(self, r: int):
        region = self.strike[r]
        for t in self.teams:
            if REGION_OF[t.town] != region:
                continue
            if self.owner.get(region) == t.i or self.owner.get(t.town) == t.i or t.taxed_at == t.town:
                t.st['safe_by_town'] += 1
            elif t.spec['knight']:
                self.spend_special(t, 'knight')
                t.st['knights_lost'] += 1
            elif t.carry:
                lose = sum(t.carry.values()) // 2
                for g in sorted(t.carry, key=lambda g: -VALUE[g]):
                    k = min(lose, t.carry[g])
                    t.carry[g] -= k
                    lose -= k
                    t.st['goods_lost'] += k
                t.carry = +t.carry

    def restock(self):
        for town, (g, mx, rate) in PRODUCERS.items():
            self.stock[town][g] = max(self.stock[town][g], min(mx, self.stock[town][g] + rate))

    def check(self):
        cards = len(self.stack) + len(self.row) + len(self.discard) + sum(sum(t.hand.values()) for t in self.teams)
        assert cards == sum(STACK.values()), cards
        specs = len(self.sdeck) + len(self.srow) + len(self.sdiscard) + sum(sum(t.spec.values()) for t in self.teams)
        assert specs == sum(SPECIALS.values()), specs
        coins = sum(t.coins for t in self.teams)
        assert coins == self.opt.coins * len(self.teams) - self.bank_in + self.bank_out, coins
        assert all(t.coins >= 0 and min(t.hand.values(), default=0) >= 0 for t in self.teams)

    def score(self, t: Team) -> tuple:
        pts = sum(self.opt.cappts if x in REGIONS else self.opt.townpts for x, o in self.owner.items() if o == t.i)
        return t.coins + pts, t.deliveries

    def play(self) -> dict:
        lead_mid = None
        for r in range(self.opt.rounds):
            self.rnd = r
            for t in self.teams:
                t.taxed_at = None
            for t in self.teams:
                self.turn(t)
            self.round_end()
            self.restock()
            self.check()
            if r == self.opt.rounds // 2:
                top = max(self.score(t) for t in self.teams)
                leaders = [t.i for t in self.teams if self.score(t) == top]
                lead_mid = leaders[0] if len(leaders) == 1 else None
        top = max(self.score(t) for t in self.teams)
        winners = [t.i for t in self.teams if self.score(t) == top]
        for t in self.teams:
            t.st['towns'] = sum(1 for o in self.owner.values() if o == t.i)
        return {'winners': winners, 'lead_mid': lead_mid}


def options(argv=None) -> argparse.Namespace:
    ap = argparse.ArgumentParser()
    ap.add_argument('--games', type=int, default=2000)
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--bots', default='han,traveller,eco,warlord,balanced')
    ap.add_argument('--rounds', type=int, default=15)
    ap.add_argument('--coins', type=int, default=10)
    ap.add_argument('--hand', type=int, default=7)
    ap.add_argument('--cap', type=int, default=0)     # Bart 12-07: "you should be able to control all of the cities"
    ap.add_argument('--reward', default='1')     # Bart 12-07: an objective pays coins and 1 special card
    ap.add_argument('--bandits', default='on')
    ap.add_argument('--knight', type=int, default=3)
    ap.add_argument('--log', action='store_true')
    ap.add_argument('--row', type=int, default=3)    # Bart 2026-12-07: 3 face-up cards flip open beside the stack
    ap.add_argument('--draw', type=int, default=2)
    ap.add_argument('--buy', default='arrive')
    ap.add_argument('--own', default='capitals')
    ap.add_argument('--market', default='region')
    ap.add_argument('--cappts', type=int, default=2)
    ap.add_argument('--tax', type=int, default=2)
    ap.add_argument('--townpts', type=int, default=0)
    ap.add_argument('--sell', type=int, default=1)    # 1: cities buy spare cards (Bart 12-06); 0: off
    ap.add_argument('--far', type=int, default=1)       # coins per card of reach on delivery (Bart, 2026-12-06)
    ap.add_argument('--robber', type=int, default=6)    # every N rounds the robber robs all outside an owned town; 0: bandits
    ap.add_argument('--rob', type=int, default=50)      # % of coins taken without a knight
    ap.add_argument('--robk', type=int, default=25)     # % with a knight
    ap.add_argument('--hide', type=int, default=1)      # bots hide in an owned town in the robber's round
    ap.add_argument('--start', default='venice')        # venice: all start there (Bart 12-06); home: own a capital; random: old
    return ap.parse_args(argv)


def main():
    opt = options()
    bots = opt.bots.split(',')
    rng = random.Random(opt.seed)
    wins, stats, mid, homes, homen = Counter(), defaultdict(list), [0, 0], Counter(), Counter()
    for _ in range(opt.games):
        seats = bots[:]
        rng.shuffle(seats)
        g = Game(seats, rng, opt)
        res = g.play()
        for w in res['winners']:
            wins[seats[w]] += 1 / len(res['winners'])
            homes[getattr(g.teams[w], 'home', None)] += 1 / len(res['winners'])
        homen.update(getattr(t, 'home', None) for t in g.teams)
        if res['lead_mid'] is not None:
            mid[0] += 1
            mid[1] += (res['lead_mid'] in res['winners']) / len(res['winners'])
        for t in g.teams:
            stats[t.persona].append({'coins': t.coins, 'deliveries': t.deliveries, **t.st})
        if opt.log:
            print('\n'.join(g.log))
            break
    keys = ['coins', 'deliveries', 'towns', 'claims', 'takeovers', 'towns_lost', 'tax_got', 'market_got', 'tax_paid',
            'knights_bought', 'knights_lost', 'goods_lost', 'robbed', 'hid', 'passages', 'thefts', 'sabotage', 'cleared', 'cards_bought', 'dropped']
    seats_of = Counter(bots)
    print(f"{opt.games} games, {len(bots)} teams, {opt.rounds} rounds, cap {opt.cap or '-'}, reward {opt.reward}, "
          f"robber {opt.robber or 'off, bandits ' + opt.bandits}, special card {opt.knight} coins, draw {opt.draw}, buy {opt.buy}, tax {opt.tax}, "
          f"own {opt.own}, capital points {opt.cappts}, town points {opt.townpts}, sell {opt.sell}, far {opt.far}, "
          f"market {opt.market}, row {opt.row}, start {opt.start}")
    print(f"{'persona':10s} {'win%':>5s} " + ' '.join(f'{k[:9]:>9s}' for k in keys))
    for p in seats_of:
        rows = stats[p]
        avg = [statistics.mean(r.get(k, 0) for r in rows) for k in keys]
        print(f"{p:10s} {100 * wins[p] / opt.games / seats_of[p]:5.1f} " + ' '.join(f'{a:9.1f}' for a in avg))
    if opt.start == 'home':
        print('win% by home: ' + ', '.join(f'{h} {100 * homes[h] / homen[h]:.0f}' for h in HOMES))
    if mid[0]:
        print(f'leader at half time wins {100 * mid[1] / mid[0]:.0f}% (fair {100 / len(bots):.0f}%)')


if __name__ == '__main__':
    main()
