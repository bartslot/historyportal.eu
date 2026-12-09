"""Merchants & Bandits online: games with a join code, seats for players and bots, saved on disk.

Bart, 2026-12-07: "children tomorrow can play the game together in the class ... A guest account should work with a code
you fill in." A host opens a game and gets a 4-letter code; the others type it with their name and get a seat. No
accounts: a seat is a secret token the browser keeps.

Every request is one short process (the web server runs `engine.py` for each action), so a game lives in a file:
DATA/<CODE>.pickle, locked while it changes. After every change each player's page is written to DATA/<CODE>/<token>.json
with a version number in DATA/<CODE>/ver, so the browsers' polling is a plain file read (no Python)."""
import fcntl
import json
import pickle
import random
import re
import secrets
import time
from contextlib import contextmanager
from pathlib import Path

from play import AVATARS, NAMES, Nope, Table

CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'      # no 0/O, 1/I: easy to read off the class screen
MAX_SEATS = 5
TIMERS = (0, 60, 90, 120, 180)
BOT_KINDS = [k for k in NAMES if k != 'you']
KEEP_DAYS = 3
OPEN_HOURS = 2          # a lobby shows in the start screen's list of open games this long after its last change


class Room:
    def __init__(self, code: str, host: str, bots: list, secs: int, ava=None, admin=False):
        """Bart 12-07: "I would love to admin the game and create 3 lessons". An admin hosts without a seat: the teacher
        runs the game and watches the board (every seat, nobody's hand)."""
        self.code, self.bots, self.secs = code, bots, secs
        self.admin, self.admin_name = (token(), host) if admin else (None, None)
        self.seats = [] if admin else [{'kind': 'human', 'name': host, 'token': token()}]
        if not admin:
            self.seats[0]['ava'] = free_ava(self, ava)
        self.table, self.ver = None, 0

    @property
    def host(self) -> str:
        return getattr(self, 'admin', None) or self.seats[0]['token']

    def is_admin(self, tok) -> bool:
        return bool(tok) and tok == getattr(self, 'admin', None)

    def seat_of(self, tok: str) -> int:
        """The token's seat at the table (or in the lobby before the start)."""
        seats = self.table.meta if self.table else self.seats
        for i, x in enumerate(seats):
            if x.get('token') == tok:
                return i
        raise Nope('That seat is not in this game. Join again from the list.')

    def page(self, tok: str) -> dict:
        base = {'code': self.code, 'v': self.ver, 'host': tok == self.host, 'secs': self.secs}
        if self.table is None:
            seats = [{'name': x['name'], 'kind': 'human', 'ava': x['ava'], 'colour': AVATARS[x['ava']]} for x in self.seats]
            seats += [{'name': NAMES[b], 'kind': 'bot', 'ava': a, 'colour': AVATARS[a]} for b, a in zip(self.bots, bot_avas(self))]
            you = None if self.is_admin(tok) else self.seat_of(tok)
            run = getattr(self, 'admin', None) is not None           # an admin runs this lobby: nobody in the seats hosts
            return {**base, 'lobby': True, 'you': you, 'admin': self.is_admin(tok), 'run': run,
                    'hostname': self.admin_name if run else self.seats[0]['name'], 'seats': seats, 'bots': self.bots, 'max': MAX_SEATS}
        if self.is_admin(tok):
            return {**base, 'lobby': False, **self.table.watch()}
        return {**base, 'lobby': False, **self.table.state(self.seat_of(tok))}


# Bart 2026-12-07: "a character that is already picked cannot be picked by other players". Players hold their merchant;
# bots take what is left, from the end of the row, and step aside when a player picks theirs.
def taken(room: Room, skip=None) -> set:
    return {x['ava'] for x in room.seats if x.get('ava') is not None and x is not skip}


def free_ava(room: Room, want=None, skip=None) -> int:
    """The merchant asked for when nobody holds it, else a free one at random."""
    used = taken(room, skip)
    if isinstance(want, int) and not isinstance(want, bool) and 0 <= want < len(AVATARS) and want not in used:
        return want
    return random.choice([i for i in range(len(AVATARS)) if i not in used])


def bot_avas(room: Room) -> list:
    used = taken(room)
    return [i for i in reversed(range(len(AVATARS))) if i not in used][:len(room.bots)]


def token() -> str:
    return secrets.token_urlsafe(18)[:24]


def clean_name(raw) -> str:
    name = re.sub(r'[^\w .\'-]', '', str(raw or ''), flags=re.UNICODE).strip()[:16]
    if not name:
        raise Nope('Type your name.')
    return name


def clean_code(raw) -> str:
    code = str(raw or '').strip().upper()
    if not re.fullmatch(f'[{CODE_CHARS}]{{4}}', code):
        raise Nope('A game code has 4 letters, like K7QP.')
    return code


def clean_bots(raw) -> list:
    bots = [b for b in raw if b in BOT_KINDS] if isinstance(raw, list) else []
    return list(dict.fromkeys(bots))        # each bot kind once: its colour is its own


# store ----------------------------------------------------------------------------------------------------------------
@contextmanager
def locked(data: Path, code: str):
    data.mkdir(parents=True, exist_ok=True)
    with open(data / f'{code}.lock', 'a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)


def load(data: Path, code: str) -> Room:
    f = data / f'{code}.pickle'
    if not f.exists():
        raise Nope(f'No game with the code {code}.')
    room = pickle.loads(f.read_bytes())
    for x in room.seats:                    # a lobby from before the merchants: each player gets a free one
        if x.get('ava') is None:
            x['ava'] = free_ava(room, skip=x)
    return room


def save(data: Path, room: Room):
    """Write the game, then every player's page, then the version the browsers poll."""
    room.ver += 1
    tmp = data / f'{room.code}.pickle.tmp'
    tmp.write_bytes(pickle.dumps(room))
    tmp.replace(data / f'{room.code}.pickle')
    pages = data / room.code
    pages.mkdir(exist_ok=True)
    seats = room.table.meta if room.table else room.seats
    pages_of = {tok: room.page(tok) for tok in [x.get('token') for x in seats] + [getattr(room, 'admin', None)] if tok}
    pages_of.update({tok: {'gone': GONE, 'v': room.ver} for tok in getattr(room, 'gone', ())})   # taken out by the host
    for tok, p in pages_of.items():
        out = pages / f'{tok}.json.tmp'
        out.write_text(json.dumps(p))
        out.replace(pages / f'{tok}.json')
    (pages / 'ver.tmp').write_text(str(room.ver))
    (pages / 'ver.tmp').replace(pages / 'ver')
    # Bart 2026-12-07: "you should see active games in a list to get access". A lobby leaves a small public card
    # (no tokens) in DATA/open/; the start screen lists those. A started game takes its card away.
    card = data / 'open' / f'{room.code}.json'
    if room.table is None:
        card.parent.mkdir(exist_ok=True)
        card.with_suffix('.tmp').write_text(json.dumps({'code': room.code, 'host': getattr(room, 'admin_name', None) or room.seats[0]['name'],
                                                        'players': len(room.seats), 'max': MAX_SEATS}))   # bots give up their seats
        card.with_suffix('.tmp').replace(card)
    else:
        card.unlink(missing_ok=True)


def open_games(data: Path) -> list:
    """The lobbies changed in the last OPEN_HOURS, newest first: what the web server lists without Python."""
    limit, out = time.time() - OPEN_HOURS * 3600, []
    for f in (data / 'open').glob('*.json'):
        if f.stat().st_mtime >= limit:
            out.append((f.stat().st_mtime, json.loads(f.read_text())))
    return [g for _, g in sorted(out, key=lambda x: -x[0])][:12]


def sweep(data: Path):
    """Games older than KEEP_DAYS go."""
    limit = time.time() - KEEP_DAYS * 86400
    for f in data.glob('*.pickle'):
        if f.stat().st_mtime < limit:
            code = f.stem
            for g in [f, data / f'{code}.lock', data / 'open' / f'{code}.json', *(data / code).glob('*')]:
                g.unlink(missing_ok=True)
            if (data / code).exists():
                (data / code).rmdir()


# requests -------------------------------------------------------------------------------------------------------------
def handle(data: Path, op: str, body: dict) -> tuple:
    """One request: (status, json body). Rule breaks come back as 400 with a message for the player."""
    if not isinstance(body, dict):
        return 400, {'error': 'Bad request.'}
    try:
        if op == 'new':
            return 200, new(data, body)
        if op not in OPS and op != 'again':
            return 404, {'error': 'Unknown request.'}
        code = clean_code(body.get('code'))
        with locked(data, code):
            room = load(data, code)
            out = again(data, room, body) if op == 'again' else OPS[op](room, body)
            save(data, room)
            return 200, out
    except Nope as e:
        return 400, {'error': str(e)}
    except (KeyError, ValueError, TypeError) as e:
        return 400, {'error': f'Bad request ({e}).'}


def open_room(data: Path, make) -> Room:
    """make(code) -> Room for a free code; saved before the code's lock lets go."""
    data.mkdir(parents=True, exist_ok=True)
    for _ in range(50):
        code = ''.join(secrets.choice(CODE_CHARS) for _ in range(4))
        with locked(data, code):
            if (data / f'{code}.pickle').exists():
                continue
            room = make(code)
            save(data, room)
            return room
    raise Nope('No free game code. Try again.')


def new(data: Path, body: dict) -> dict:
    sweep(data)
    secs = int(body.get('secs', 90))

    def make(code):
        room = Room(code, clean_name(body.get('name')), clean_bots(body.get('bots')), secs if secs in TIMERS else 90,
                    body.get('ava'), admin=bool(body.get('admin')))
        if body.get('start'):                     # play against the bots now, no lobby
            start_table(room)
        return room
    room = open_room(data, make)
    return {'code': room.code, 'token': room.host, **room.page(room.host)}


def join(room: Room, body: dict) -> dict:
    tok = body.get('token')
    if room.is_admin(tok) or tok and any(x.get('token') == tok for x in (room.table.meta if room.table else room.seats)):
        return {'token': tok, **room.page(tok)}          # back after a reload or a closed laptop
    if tok in getattr(room, 'gone', {}):
        raise Nope(GONE)                                  # taken out by the host: not back in on a reload
    if room.table:
        raise Nope('This game has started. Pick an open game from the list.')
    if len(room.seats) + len(room.bots) >= MAX_SEATS:
        if not room.bots:
            raise Nope(f'This game is full ({MAX_SEATS} players).')
        room.bots.pop()                                   # a player beats a bot to the seat
    name, names = clean_name(body.get('name')), {x['name'] for x in room.seats}
    n = 2
    while name in names:
        name = f'{name[:13]} {n}'
        n += 1
    seat = {'kind': 'human', 'name': name, 'token': token(), 'ava': free_ava(room, body.get('ava'))}
    room.seats.append(seat)
    return {'token': seat['token'], **room.page(seat['token'])}


def pick_ava(room: Room, body: dict) -> dict:
    """A player picks another merchant in the lobby."""
    if room.table:
        raise Nope('The game has started.')
    tok = body.get('token')
    seat = room.seats[room.seat_of(tok)]
    want = body.get('ava')
    if not isinstance(want, int) or isinstance(want, bool) or not 0 <= want < len(AVATARS):
        raise Nope('Pick a merchant.')
    holder = next((x for x in room.seats if x.get('ava') == want and x is not seat), None)
    if holder:
        raise Nope(f'{holder["name"]} has this merchant. Pick another one.')
    seat['ava'] = want
    return room.page(tok)


def host_only(room: Room, body: dict):
    if body.get('token') != room.host:
        raise Nope('Only the host can do that.')


def set_bots(room: Room, body: dict) -> dict:
    host_only(room, body)
    if room.table:
        raise Nope('The game has started.')
    room.bots = clean_bots(body.get('bots'))[:MAX_SEATS - len(room.seats)]
    if 'secs' in body and int(body['secs']) in TIMERS:
        room.secs = int(body['secs'])
    return room.page(room.host)


def start_table(room: Room):
    if getattr(room, 'admin', None) and not room.seats:
        raise Nope('Wait for at least one player to join.')
    if len(room.seats) + len(room.bots) < 2:
        raise Nope('A game needs at least 2 players or bots.')
    seats = [{'kind': 'human', 'name': x['name'], 'token': x['token'], 'ava': x['ava']} for x in room.seats]
    seats += [{'kind': 'bot', 'persona': b, 'ava': a} for b, a in zip(room.bots, bot_avas(room))]
    room.table = Table(seats, random.randrange(10**6), secs=room.secs)


def start(room: Room, body: dict) -> dict:
    host_only(room, body)
    if room.table:
        raise Nope('The game has started.')
    start_table(room)
    return room.page(room.host)


def act(room: Room, body: dict) -> dict:
    if room.table is None:
        raise Nope('The game has not started yet.')
    tok = body.get('token')
    seat, t = room.seat_of(tok), room.table
    a = body.get('action')
    if not isinstance(a, dict):
        raise Nope('Bad action.')
    if a.get('type') == 'answer':                       # anyone answers a trade offer, also off turn
        t.deal_answer(seat, bool(a.get('yes')))
    elif seat != t.cur:
        raise Nope(f'It is {t.label(t.teams[t.cur])}\'s turn.')
    else:
        t.act(a)
    return room.page(tok)


def tick(room: Room, body: dict) -> dict:
    """Any player's page (and the admin's) calls this when the clock of the player on turn shows 0."""
    if room.table is None:
        raise Nope('The game has not started yet.')
    tok = body.get('token')
    if not room.is_admin(tok):
        room.seat_of(tok)
    room.table.timeout()
    return room.page(tok)


def botplay(room: Room, body: dict) -> dict:
    host_only(room, body)
    if room.table is None:
        raise Nope('The game has not started yet.')
    room.table.to_bot(int(body['seat']))
    return room.page(room.host)


def leave(room: Room, body: dict) -> dict:
    """Bart 12-07: "when a live player leaves, its seat will go to a bot. so people can continue playing". In the lobby the
    seat goes (the next player hosts when the host leaves); a lobby the last player leaves stays until the sweep."""
    if room.is_admin(body.get('token')):          # the game goes on without the admin
        return {'left': True}
    i = room.seat_of(body.get('token'))
    if room.table is None:
        if getattr(room, 'admin', None) or len(room.seats) > 1:
            room.seats.pop(i)
    elif i in room.table.humans and not room.table.over:
        room.table.to_bot(i)
    return {'left': True}


def kick(room: Room, body: dict) -> dict:
    """Bart 12-09: "the boot player option for the host/teacher". In the lobby the seat goes; in a game a bot plays it
    on. The player taken out gets a page saying so; their seat token stops working."""
    host_only(room, body)
    i = int(body['seat'])
    seats = room.table.meta if room.table else room.seats
    if not 0 <= i < len(seats) or not seats[i].get('token'):
        raise Nope('That is not a player.')
    if body.get('name') not in (None, seats[i].get('name')):
        raise Nope('That player is not in this game any more.')     # the list moved on (someone left) before the click
    tok = seats[i]['token']
    if tok == room.host:
        raise Nope('You host this game: leave it instead.')
    if room.table is None:
        room.seats.pop(i)
    elif room.table.over:
        raise Nope('The game is over.')
    else:
        if i in room.table.humans:
            room.table.to_bot(i)
        seats[i]['token'] = None
    room.gone = {**getattr(room, 'gone', {}), tok: True}
    return room.page(room.host)


def again(data: Path, room: Room, body: dict) -> dict:
    """Bart 12-09: "I want that you immediately go back to the same lobby so the host can start the game". The first
    "Play again" after a game opens one lobby with every player still in it seated in the same order (same names,
    merchants, host, bots and timer); everyone who asks gets their seat in that same lobby."""
    tok = body.get('token')
    if not room.is_admin(tok):
        room.seat_of(tok)
    if room.table is None or not room.table.over:
        raise Nope('The game is not over yet.')
    if getattr(room, 'again', None) is None:
        t = room.table
        playing = {m['token'] for i, m in enumerate(t.meta) if i in t.humans and m.get('token')}
        humans = [x for x in room.seats if x['token'] in playing]   # all seated now; the host takes out who doesn't come
        admin = getattr(room, 'admin', None)
        if not humans and not admin:
            raise Nope('Everybody left this game. Open a new one.')

        def make(code):
            first = humans[0] if humans and not admin else {'name': room.admin_name, 'ava': None}
            nxt = Room(code, first['name'], room.bots[:MAX_SEATS - len(humans)], room.secs, first['ava'], admin=bool(admin))
            for x in humans[0 if admin else 1:]:
                nxt.seats.append({'kind': 'human', 'name': x['name'], 'token': token(), 'ava': x['ava']})
            return nxt
        nxt = open_room(data, make)
        new_toks = ([nxt.admin] if admin else []) + [x['token'] for x in nxt.seats]
        old_toks = ([admin] if admin else []) + [x['token'] for x in humans]
        room.again = {'code': nxt.code, 'tokens': dict(zip(old_toks, new_toks))}
    if tok not in room.again['tokens']:
        raise Nope('Your seat is not in the next game. Join it from the list.')
    return {'code': room.again['code'], 'token': room.again['tokens'][tok]}


OPS = {'join': join, 'ava': pick_ava, 'bots': set_bots, 'start': start, 'act': act, 'tick': tick, 'botplay': botplay,
       'leave': leave, 'kick': kick}
GONE = 'The host took you out of that game. Join another one from the list.'


def read_page(data: Path, code: str, tok: str, v=None, after=None) -> tuple:
    """What the web server does for a poll, without Python there: the same thing here for the dev server."""
    try:
        code = clean_code(code)
    except Nope as e:
        return 422, {'error': str(e)}
    if not re.fullmatch(r'[A-Za-z0-9_-]{16,40}', tok or ''):
        return 422, {'error': 'Bad seat.'}
    f = data / code / f'{tok}.json'
    if not f.exists():
        return 404, {'error': 'No game with that code, or this seat is gone.'}
    ver = int((data / code / 'ver').read_text())
    if v is not None and int(v) == ver:
        return 200, {'same': True, 'v': ver, 'now': time.time()}
    page = json.loads(f.read_text())
    if after is not None and isinstance(page.get('steps'), list):
        page['steps'] = [x for x in page['steps'] if x['id'] > int(after)]
    page['now'] = time.time()
    return 200, page
