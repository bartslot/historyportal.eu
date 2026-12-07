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

from play import COLOUR, HUMAN_COLOURS, NAMES, Nope, Table

CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'      # no 0/O, 1/I: easy to read off the class screen
MAX_SEATS = 5
TIMERS = (0, 60, 90, 120, 180)
BOT_KINDS = [k for k in NAMES if k != 'you']
KEEP_DAYS = 3
OPEN_HOURS = 2          # a lobby shows in the start screen's list of open games this long after its last change


class Room:
    def __init__(self, code: str, host: str, bots: list, secs: int):
        self.code, self.bots, self.secs = code, bots, secs
        self.seats = [{'kind': 'human', 'name': host, 'token': token()}]
        self.table, self.ver, self.created = None, 0, time.time()

    @property
    def host(self) -> str:
        return self.seats[0]['token']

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
            colours = iter(HUMAN_COLOURS)
            seats = [{'name': x['name'], 'kind': 'human', 'colour': next(colours)} for x in self.seats]
            seats += [{'name': NAMES[b], 'kind': 'bot', 'colour': COLOUR[b]} for b in self.bots]
            return {**base, 'lobby': True, 'you': self.seat_of(tok), 'seats': seats, 'bots': self.bots,
                    'botkinds': {k: NAMES[k] for k in BOT_KINDS}, 'max': MAX_SEATS, 'timers': TIMERS}
        return {**base, 'lobby': False, **self.table.state(self.seat_of(tok))}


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
    return pickle.loads(f.read_bytes())


def save(data: Path, room: Room):
    """Write the game, then every player's page, then the version the browsers poll."""
    room.ver += 1
    tmp = data / f'{room.code}.pickle.tmp'
    tmp.write_bytes(pickle.dumps(room))
    tmp.replace(data / f'{room.code}.pickle')
    pages = data / room.code
    pages.mkdir(exist_ok=True)
    seats = room.table.meta if room.table else room.seats
    for x in seats:
        if x.get('token'):
            out = pages / f'{x["token"]}.json.tmp'
            out.write_text(json.dumps(room.page(x['token'])))
            out.replace(pages / f'{x["token"]}.json')
    (pages / 'ver.tmp').write_text(str(room.ver))
    (pages / 'ver.tmp').replace(pages / 'ver')
    # Bart 2026-12-07: "you should see active games in a list to get access". A lobby leaves a small public card
    # (no tokens) in DATA/open/; the start screen lists those. A started game takes its card away.
    card = data / 'open' / f'{room.code}.json'
    if room.table is None:
        card.parent.mkdir(exist_ok=True)
        card.with_suffix('.tmp').write_text(json.dumps({'code': room.code, 'host': room.seats[0]['name'],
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
        if op not in OPS:
            return 404, {'error': 'Unknown request.'}
        code = clean_code(body.get('code'))
        with locked(data, code):
            room = load(data, code)
            out = OPS[op](room, body)
            save(data, room)
            return 200, out
    except Nope as e:
        return 400, {'error': str(e)}
    except (KeyError, ValueError, TypeError) as e:
        return 400, {'error': f'Bad request ({e}).'}


def new(data: Path, body: dict) -> dict:
    data.mkdir(parents=True, exist_ok=True)
    sweep(data)
    secs = int(body.get('secs', 90))
    room = None
    for _ in range(50):
        code = ''.join(secrets.choice(CODE_CHARS) for _ in range(4))
        with locked(data, code):
            if (data / f'{code}.pickle').exists():
                continue
            room = Room(code, clean_name(body.get('name')), clean_bots(body.get('bots')), secs if secs in TIMERS else 90)
            if body.get('start'):                     # play against the bots now, no lobby
                start_table(room)
            save(data, room)
            break
    if room is None:
        raise Nope('No free game code. Try again.')
    return {'code': room.code, 'token': room.host, **room.page(room.host)}


def join(room: Room, body: dict) -> dict:
    tok = body.get('token')
    if tok and any(x.get('token') == tok for x in (room.table.meta if room.table else room.seats)):
        return {'token': tok, **room.page(tok)}          # back after a reload or a closed laptop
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
    seat = {'kind': 'human', 'name': name, 'token': token()}
    room.seats.append(seat)
    return {'token': seat['token'], **room.page(seat['token'])}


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
    if len(room.seats) + len(room.bots) < 2:
        raise Nope('A game needs at least 2 players or bots.')
    seats = [{'kind': 'human', 'name': x['name'], 'token': x['token']} for x in room.seats]
    seats += [{'kind': 'bot', 'persona': b} for b in room.bots]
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
    """Any player's page calls this when the clock of the player on turn shows 0."""
    if room.table is None:
        raise Nope('The game has not started yet.')
    tok = body.get('token')
    room.seat_of(tok)
    room.table.timeout()
    return room.page(tok)


def botplay(room: Room, body: dict) -> dict:
    host_only(room, body)
    if room.table is None:
        raise Nope('The game has not started yet.')
    room.table.to_bot(int(body['seat']))
    return room.page(room.host)


def state(room: Room, body: dict) -> dict:
    tok = body.get('token')
    room.seat_of(tok)
    return room.page(tok)


OPS = {'join': join, 'bots': set_bots, 'start': start, 'act': act, 'tick': tick, 'botplay': botplay, 'state': state}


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
