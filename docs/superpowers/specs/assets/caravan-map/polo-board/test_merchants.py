"""Self-check for Merchants & Bandits online: players join with a code and play whole games against each other and
bots, with trades, timers and a bot taking a seat over. Run: python3 test_merchants.py"""
import json
import random
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[6] / 'resources/merchants/engine'   # the game's one copy (deployed)
sys.path.insert(0, str(ENGINE))
import merchants
from merchants import handle, read_page



def cli(data: Path, op: str, body: dict) -> tuple:
    """The way the web server calls it: a process per request."""
    p = subprocess.run([sys.executable, str(ENGINE / 'engine.py'), str(data), op], input=json.dumps(body), capture_output=True,
                       text=True, timeout=20, cwd=ENGINE)
    assert p.returncode == 0, p.stderr
    out = json.loads(p.stdout)
    return out['status'], out['body']


def ok(res):
    status, body = res
    assert status == 200, body
    return body


def page(data, code, tok):
    return ok(read_page(data, code, tok))


def play_turn(data, code, tok, rng, call=handle):
    """A random but legal-ish turn: take cards, maybe trade, travel or buy, end."""
    s = page(data, code, tok)
    for _ in range(40):
        ph = s['phase']
        if ph in ('wait', 'over'):
            return s
        if ph == 'objective':
            a = {'type': 'objective', 'i': rng.randrange(len(s['offer']))}
        elif ph == 'draw':
            a = {'type': 'draw', 'i': rng.choice([None, 0, 1])}
        else:
            hand = {k: n for k, n in s['hand'].items() if n}
            coins = next(t['coins'] for t in s['teams'] if t['i'] == s['you'])
            if not s['deal'] and len(hand) >= 2 and rng.random() < 0.3:
                give, want = rng.sample(sorted(hand), 1)[0], rng.choice(['horse', 'camel', 'donkey', 'boat'])
                a = {'type': 'offer', 'give': {give: 1}, 'want': {want: 1}} if want != give else {'type': 'end'}
            elif s['deal'] and s['deal']['from'] == s['you']:     # a yes trades at once: only a no is left standing
                a = {'type': 'cancel'}
            elif any(n >= 3 for n in hand.values()) and rng.random() < 0.2:
                give = next(k for k, n in hand.items() if n >= 3)
                a = {'type': 'bank', 'give': give, 'get': rng.choice([k for k in ('horse', 'camel', 'donkey', 'boat') if k != give])}
            elif s['reach'] and any(r['ok'] for r in s['reach']) and not s['moved'] and rng.random() < 0.8:
                a = {'type': 'move', 'to': rng.choice([r['to'] for r in s['reach'] if r['ok']])}
            elif s['here']['can_trade'] and any(g['stock'] and g['need'] and coins >= g['price'] for g in s['here']['goods']):
                a = {'type': 'goods', 'good': next(g['good'] for g in s['here']['goods'] if g['stock'] and g['need'] and coins >= g['price'])}
            else:
                a = {'type': 'end'}
        status, body = call(data, 'act', {'code': code, 'token': tok, 'action': a})
        if status != 200:          # a rule said no: fine for random play, end the turn instead
            assert 'error' in body, body
            status, body = call(data, 'act', {'code': code, 'token': tok, 'action': {'type': 'end'}})
            if status != 200:
                return page(data, code, tok)
        s = page(data, code, tok)
    return s


def game(seed: int, call=handle) -> dict:
    rng = random.Random(seed)
    data = Path(tempfile.mkdtemp())
    host = ok(call(data, 'new', {'name': 'Anna', 'bots': ['han', 'eco'], 'secs': 90}))
    code, toks = host['code'], {'Anna': host['token']}
    assert host['lobby'] and len(host['seats']) == 3
    for n in ('Bram', 'Cem'):
        toks[n] = ok(call(data, 'join', {'code': code.lower(), 'name': n}))['token']
    assert call(data, 'start', {'code': code, 'token': toks['Bram']})[0] == 400, 'only the host starts'
    p = ok(call(data, 'join', {'code': code, 'name': 'Anna'}))      # same name gets a number
    assert p['seats'][3]['name'] == 'Anna 2' and len(p['seats']) == 5
    toks['Anna 2'] = p['token']
    toks['Dirk'] = ok(call(data, 'join', {'code': code, 'name': 'Dirk'}))['token']   # a bot gives way to a player
    s = ok(call(data, 'start', {'code': code, 'token': toks['Anna']}))
    assert not s['lobby'] and len(s['teams']) == 5 and sum(t['human'] for t in s['teams']) == 5
    assert call(data, 'join', {'code': code, 'name': 'Late'})[0] == 400, 'no joining after the start'
    again = ok(call(data, 'join', {'code': code, 'token': toks['Bram']}))     # back after a reload
    assert again['token'] == toks['Bram']
    kicked = took_over = False
    for _ in range(400):
        any_page = page(data, code, toks['Anna'])
        if any_page['phase'] == 'over':
            break
        cur = any_page['cur']
        mine = [t for t in toks.values() if page(data, code, t)['you'] == cur]
        if not mine:      # a bot is on turn only inside a request, never between requests
            raise AssertionError('nobody on turn between requests')
        tok = mine[0]
        others = [t for t in toks.values() if t != tok]
        s = page(data, code, tok)
        if s['deal'] is None and s['phase'] == 'act' and any(s['hand'].values()) and rng.random() < 0.2:
            give = next(k for k, n in s['hand'].items() if n)
            want = next(k for k in ('horse', 'camel', 'donkey', 'boat') if k != give)
            if call(data, 'act', {'code': code, 'token': tok, 'action': {'type': 'offer', 'give': {give: 1}, 'want': {want: 1}}})[0] == 200:
                for o in others:     # the other players answer off turn
                    call(data, 'act', {'code': code, 'token': o, 'action': {'type': 'answer', 'yes': rng.random() < 0.5}})
        if not kicked and s['round'] >= 3:            # nobody plays: the clock runs out
            assert call(data, 'tick', {'code': code, 'token': others[0]})[0] == 400, 'too early'
            room = merchants.load(data, code)
            room.table.deadline = time.time() - 1
            with merchants.locked(data, code):
                merchants.save(data, room)
            ok(call(data, 'tick', {'code': code, 'token': others[0]}))
            kicked = True
            assert 'time ran out' in ' '.join(page(data, code, toks['Anna'])['events'][:6])
            continue
        if not took_over and s['round'] >= 6 and tok != toks['Anna']:
            seat = s['you']
            ok(call(data, 'botplay', {'code': code, 'token': toks['Anna'], 'seat': seat}))
            toks = {k: v for k, v in toks.items() if v != tok}
            took_over = True
            continue
        play_turn(data, code, tok, rng, call)
    final = page(data, code, toks['Anna'])
    assert final['phase'] == 'over', final['round']
    assert kicked and took_over
    return final


def cards_check():
    """Thief, Saboteur and the 1-turn free passage, straight on a Table."""
    from play import Nope, Table
    from polosim import EDGES
    seats = [{'kind': 'human', 'name': n, 'token': n * 20} for n in 'AB']
    tb = Table(seats, 7)
    tb.opt.actions = 0
    while tb.phase() == 'objective':
        tb.act({'type': tb.phase(), 'i': 0})
    while tb.phase() == 'draw':
        tb.act({'type': 'draw', 'i': None})
    me, other = tb.you, tb.teams[1 - tb.you.i]
    mine, theirs = sum(me.hand.values()), sum(other.hand.values())
    me.spec['thief'] = 1
    tb.act({'type': 'thief', 'target': other.i})
    assert (sum(me.hand.values()), sum(other.hand.values())) == (mine + 1, theirs - 1) and not me.spec['thief']
    on_turn, tb.seat_i = tb.seat_i, other.i
    assert [tb.seen(x) for x in tb.steps_() if x['kind'] == 'thief'][-1]['card'] is not None   # the robbed player sees it
    tb.seat_i = on_turn
    to = EDGES[me.town][0][0]
    me.spec['saboteur'] = 1
    tb.act({'type': 'sabotage', 'road': [me.town, to]})
    assert tb.block == frozenset((me.town, to))
    try:
        tb.act({'type': 'move', 'to': to})
        raise AssertionError('moved over a blocked road')
    except Nope:
        pass
    me.spec['knight'] = 1
    tb.act({'type': 'clear'})
    assert tb.block is None and tb.cleared and not me.spec['knight']
    try:
        tb.act({'type': 'move', 'to': to})
        raise AssertionError('travelled after clearing')
    except Nope:
        pass
    g = Table(seats, 8)                                    # a pass card opens its land for the rest of the turn
    g.opt.actions = 0
    t = g.teams[0]
    t.spec['pass_mountains'], t.hand = 1, type(t.hand)()
    assert g.pay(t, 'mountains', 2) and g.pay(t, 'mountains', 1) and not t.spec['pass_mountains']
    assert not g.pay(t, 'steppe', 1)
    print('cards ok')


def rules_check():
    """Bart 2026-12-07: any order in a turn, 1 blind card + 1 pick, capitals pay their card, close towns folded."""
    import pickle
    from collections import deque
    from play import BOARD, Table
    from polosim import EDGES, INCOME
    seats = [{'kind': 'human', 'name': n, 'token': n * 20} for n in 'AB']
    tb = Table(seats, 11)
    tb.opt.actions = 0
    while tb.phase() == 'objective':
        tb.act({'type': tb.phase(), 'i': 0})
    me = tb.you
    assert tb.phase() == 'draw' and tb.draws_left == 2, (tb.phase(), tb.draws_left)   # 1 card came by itself, 2 to pick
    tb.act({'type': 'draw', 'i': None})
    tb.act({'type': 'draw', 'i': None})
    assert tb.phase() == 'act'
    tb.bank_out += 20 - me.coins                           # trade first (a special card in Venice), then travel
    me.coins = 20
    for a in ('donkey', 'donkey', 'boat'):                 # cards for either Venice road, out of the stack
        (tb.stack if a in tb.stack else tb.discard).remove(a)
        me.hand[a] += 1
    tb.act({'type': 'special'})
    to = EDGES[me.town][0][0]
    tb.act({'type': 'move', 'to': to})
    assert me.town == to
    tb.act({'type': 'end'})                                # the other player's turn
    tb.owner['venice'] = me.i                              # own Venice: its boat comes with the next turn
    while tb.phase() == 'draw':
        tb.act({'type': 'draw', 'i': None})
    tb.act({'type': 'end'})
    assert tb.cur == me.i
    gifts = [x for x in tb.steps_() if x['kind'] == 'draw' and x.get('gift') == 'venice' and x['who'] == me.i]
    assert gifts and gifts[-1]['card'] == INCOME['venice'] == 'boat'
    tb.seat_i = (me.i + 1) % 2                             # everyone sees a capital's card
    assert tb.seen(gifts[-1])['card'] == 'boat'
    old = Table(seats, 12)                                 # a game saved on board 2: towns at folded places move over
    old.board, old.teams[0].town = 2, 'saveh'
    old.stock['saveh'], old.stock['hamadan']['silk'] = type(old.stock['hamadan'])(silk=1), 2
    old.block = frozenset(('hamadan', 'saveh'))
    back = pickle.loads(pickle.dumps(old))
    assert back.board == BOARD and back.teams[0].town == 'hamadan' and back.stock['hamadan']['silk'] == 3
    assert 'saveh' not in back.stock and back.block is None
    old = Table(seats, 13)                                 # saved before points and the three objective piles (Bart 12-09)
    old.objs = deque(o for pile in old.__dict__.pop('piles') for o in pile)
    for t in old.teams:
        del t.pts
    back = pickle.loads(pickle.dumps(old))
    assert 'objs' not in back.__dict__ and sum(map(len, back.piles)) + sum(len(t.objs) for t in back.teams) == 45
    assert all(t.pts == 0 for t in back.teams)
    deal_check()
    print('rules ok')


def deal_check():
    """Bart 2026-12-07 "too many steps": the first yes trades at once, all no ends the offer, an offer adds 20 s;
    no cap on capitals; a move names its road (Venice-Ragusa has a sea lane and a mountain road)."""
    from play import TRADE_SECS, Table
    tb = Table([{'kind': 'human', 'name': n, 'token': n * 20} for n in 'AB'], 5, secs=90)
    while tb.phase() in ('objective', 'draw'):
        tb.act({'type': tb.phase(), 'i': 0} if tb.phase() != 'draw' else {'type': 'draw', 'i': None})
    me, other = tb.you, tb.teams[1 - tb.cur]
    me.hand['horse'], me.hand['camel'], other.hand['camel'], other.hand['horse'] = 2, 0, 1, 0   # (card count not checked here)
    d0 = tb.deadline
    tb.act({'type': 'offer', 'give': {'horse': 1}, 'want': {'camel': 1}})
    assert tb.deal_offer and round(tb.deadline - d0) == TRADE_SECS
    tb.deal_answer(other.i, False)                                                 # everyone said no: the offer ends
    assert tb.deal_offer is None and tb.deal_done['with'] is None
    tb.act({'type': 'offer', 'give': {'horse': 1}, 'want': {'camel': 1}})
    tb.deal_answer(other.i, True)                                                  # a yes from the other page trades at once
    assert tb.deal_offer is None and tb.deal_done['with'] == other.i
    assert (me.hand['horse'], me.hand['camel'], other.hand['horse'], other.hand['camel']) == (1, 1, 1, 0)
    for _ in range(5):
        tb.act({'type': 'offer', 'give': {'horse': 1}, 'want': {'donkey': 1}}); tb.act({'type': 'cancel'})
    assert round(tb.deadline - d0) == 3 * TRADE_SECS                               # at most 3 bonuses a turn
    assert tb.opt.cap == 0
    me.town, me.hand['boat'], me.hand['donkey'] = 'venice', 1, 2
    tb.act({'type': 'move', 'to': 'ragusa', 'land': 'mountains'})                  # the donkeys, though a boat is cheaper
    assert me.town == 'ragusa' and (me.hand['donkey'], me.hand['boat']) == (0, 1)
    travel_check(tb)
    print('deal ok')


def travel_check(tb):
    """Bart 2026-12-07: the map rings, the travel card and the move share one rule (ways); a special card pays its road in
    the same click as the move, and a player holding both picks which card goes."""
    from play import Nope
    me = tb.you
    road = lambda to: next(r for r in tb.state(me.i)['reach'] if r['to'] == to and r['land'] == 'steppe')
    me.town, me.hand['horse'], me.spec['pass_steppe'], me.free = 'constantinople', 0, 1, set()
    assert road('konya')['ways'] == ['pass'] and road('konya')['ok'] and road('konya')['pass'] == 'pass_steppe'
    tb.act({'type': 'move', 'to': 'konya', 'land': 'steppe', 'use': 'pass'})
    assert me.town == 'konya' and not me.spec['pass_steppe'] and 'steppe' in me.free
    assert road('kayseri')['ways'] == ['free']                                     # the card lies on the board this turn
    me.free, me.hand['horse'], me.spec['pass_steppe'] = set(), 2, 1
    assert road('constantinople')['ways'] == ['cards', 'pass']
    tb.act({'type': 'move', 'to': 'constantinople', 'land': 'steppe', 'use': 'cards'})
    assert (me.hand['horse'], me.spec['pass_steppe']) == (1, 1) and not me.free
    me.hand['horse'] = 2                                                           # a long road: the bots would spend the pass
    tb.act({'type': 'move', 'to': 'thessalonica', 'land': 'steppe', 'use': 'cards'})
    assert (me.hand['horse'], me.spec['pass_steppe']) == (0, 1)
    me.spec['pass_steppe'] = 0
    assert road('constantinople')['ways'] == [] and not road('constantinople')['ok']
    try:
        tb.act({'type': 'move', 'to': 'constantinople', 'land': 'steppe', 'use': 'pass'})
        raise AssertionError('travelled on a pass card it does not hold')
    except Nope:
        pass


def open_games_check():
    """A lobby shows in the list of open games until its host starts it; a bots game never shows."""
    with tempfile.TemporaryDirectory() as d:
        data = Path(d)
        host = ok(handle(data, 'new', {'name': 'Juf Anna', 'bots': ['han'], 'secs': 90}))
        ok(handle(data, 'new', {'name': 'Solo', 'bots': ['han'], 'start': True}))
        listed = merchants.open_games(data)
        assert [(g['code'], g['host'], g['players']) for g in listed] == [(host['code'], 'Juf Anna', 1)], listed
        assert 'token' not in json.dumps(listed)
        ok(handle(data, 'join', {'code': host['code'], 'name': 'Sem'}))
        assert merchants.open_games(data)[0]['players'] == 2
        ok(handle(data, 'start', {'code': host['code'], 'token': host['token']}))
        assert merchants.open_games(data) == []
    print('open games ok')


def avatars_check():
    """Bart 12-07: a player picks a merchant and plays in the colour of their clothes; a merchant someone holds can't be
    picked by another player; bots take what is left and step aside."""
    import re
    from play import AVATARS, WEB
    html = (WEB / 'index.html').read_text()
    assert json.loads(re.search(r"const AVA = (\[[^\]]*\])", html).group(1).replace("'", '"')) == AVATARS
    assert len(set(AVATARS)) == len(AVATARS) == len(list(WEB.glob('ava/*.webp')))
    with tempfile.TemporaryDirectory() as d:
        data = Path(d)
        host = ok(handle(data, 'new', {'name': 'Juf Anna', 'bots': ['han', 'eco'], 'ava': 4}))
        code = host['code']
        assert host['seats'][0]['ava'] == 4 and host['seats'][0]['colour'] == AVATARS[4]
        sem = ok(handle(data, 'join', {'code': code, 'name': 'Sem', 'ava': 4}))      # taken: he gets another one
        assert sem['seats'][1]['ava'] not in (4, None)
        status, body = handle(data, 'ava', {'code': code, 'token': sem['token'], 'ava': 4})
        assert status == 400 and 'Juf Anna' in body['error'], body
        bot_ava = sem['seats'][2]['ava']
        lob = ok(handle(data, 'ava', {'code': code, 'token': sem['token'], 'ava': bot_ava}))   # a bot's: the bot moves on
        avas = [s['ava'] for s in lob['seats']]
        assert avas[1] == bot_ava and len(set(avas)) == len(avas), avas
        g = ok(handle(data, 'start', {'code': code, 'token': host['token']}))
        assert sorted(t['ava'] for t in g['teams']) == sorted(avas)
        assert all(t['colour'] == AVATARS[t['ava']] for t in g['teams'])
        t = merchants.load(data, code).table         # a game saved on an older merchant list: the colour follows the picture
        t.__setstate__({**t.__dict__, 'avas': [12] + t.avas[1:], 'colours': ['#8b5a2b'] + t.colours[1:]})
        assert t.avas[0] == 0 and t.colours[0] == AVATARS[0], (t.avas, t.colours)
    print('avatars ok')


def leave_check():
    """Bart 12-07: a player who leaves hands the seat to a bot; in the lobby the seat frees up and the next player hosts."""
    with tempfile.TemporaryDirectory() as d:
        data = Path(d)
        host = ok(handle(data, 'new', {'name': 'Juf Anna', 'bots': ['han'], 'secs': 90}))
        code = host['code']
        sem = ok(handle(data, 'join', {'code': code, 'name': 'Sem'}))
        ok(handle(data, 'leave', {'code': code, 'token': host['token']}))
        lob = ok(handle(data, 'ava', {'code': code, 'token': sem['token'], 'ava': 3}))
        assert lob['host'] and [s['name'] for s in lob['seats'] if s['kind'] == 'human'] == ['Sem'], lob['seats']
        ana = ok(handle(data, 'join', {'code': code, 'name': 'Ana'}))
        ok(handle(data, 'start', {'code': code, 'token': sem['token']}))
        ok(handle(data, 'leave', {'code': code, 'token': ana['token']}))
        t = merchants.load(data, code).table
        i = next(i for i, x in enumerate(t.meta) if x.get('token') == ana['token'])
        assert i not in t.humans and t.label(t.teams[i]) == 'Ana (bot)'
        ok(handle(data, 'leave', {'code': code, 'token': ana['token']}))     # twice: no error
    print('leave ok')


def admin_check():
    """Bart 12-07: "I would love to admin the game and create 3 lessons". The admin hosts without a seat and watches."""
    with tempfile.TemporaryDirectory() as d:
        data = Path(d)
        adm = ok(handle(data, 'new', {'name': 'Juf Anna', 'bots': ['han'], 'secs': 90, 'admin': True}))
        code, atok = adm['code'], adm['token']
        assert adm['lobby'] and adm['host'] and adm['admin'] and adm['you'] is None
        assert [s['kind'] for s in adm['seats']] == ['bot'], adm['seats']
        assert merchants.open_games(data)[0]['host'] == 'Juf Anna'
        status, body = handle(data, 'start', {'code': code, 'token': atok})
        assert status == 400 and 'player' in body['error'], body          # bots alone: wait for a player
        sem = ok(handle(data, 'join', {'code': code, 'name': 'Sem'}))
        assert not sem['host'] and sem['you'] == 0
        back = ok(handle(data, 'join', {'code': code, 'token': atok}))    # the admin reloads
        assert back['token'] == atok and back['admin']
        g = ok(handle(data, 'start', {'code': code, 'token': atok}))
        assert g['watch'] and g['you'] is None and g['hand'] == {} and g['objs'] == [] and g['phase'] in ('wait', 'over')
        assert len(g['teams']) == 2 and json.loads((data / code / f'{atok}.json').read_text())['watch']
        status, body = handle(data, 'act', {'code': code, 'token': atok, 'action': {'type': 'end'}})
        assert status == 400, body                                       # the admin can't play a seat
        status, body = handle(data, 'tick', {'code': code, 'token': atok})
        assert 'seat' not in body.get('error', ''), body                   # the admin's page keeps the clock going
        assert ok(handle(data, 'leave', {'code': code, 'token': atok}))['left']
        sem_page = ok(handle(data, 'join', {'code': code, 'token': sem['token']}))
        assert sem_page['you'] == next(t['i'] for t in sem_page['teams'] if t['name'] == 'Sem') and not sem_page.get('watch')
    print('admin ok')


def end_now(data, code):
    """Skip to the podium."""
    with merchants.locked(data, code):
        room = merchants.load(data, code)
        room.table.over = True
        merchants.save(data, room)


def again_check():
    """Bart 12-09: "I want that you immediately go back to the same lobby so the host can start the game". After the game
    the first "Play again" opens one lobby with every player seated (same names, same merchants, same host and bots);
    the others land in the same one."""
    with tempfile.TemporaryDirectory() as d:
        data = Path(d)
        host = ok(handle(data, 'new', {'name': 'Juf Anna', 'bots': ['han'], 'secs': 60, 'ava': 4}))
        code = host['code']
        sem = ok(handle(data, 'join', {'code': code, 'name': 'Sem', 'ava': 7}))
        ok(handle(data, 'start', {'code': code, 'token': host['token']}))
        status, body = handle(data, 'again', {'code': code, 'token': sem['token']})
        assert status == 400 and 'not over' in body['error'], body
        end_now(data, code)
        a = ok(handle(data, 'again', {'code': code, 'token': sem['token']}))
        assert a['code'] != code and a['token'] != sem['token']
        b = ok(handle(data, 'again', {'code': code, 'token': host['token']}))
        assert b['code'] == a['code'] and b['token'] != a['token']           # one lobby for all, a seat each
        lob = page(data, a['code'], b['token'])
        assert lob['lobby'] and lob['host'] and lob['secs'] == 60 and lob['bots'] == ['han']
        assert [(s['name'], s['ava']) for s in lob['seats'] if s['kind'] == 'human'] == [('Juf Anna', 4), ('Sem', 7)], lob['seats']
        assert not page(data, a['code'], a['token'])['host']
        assert ok(handle(data, 'again', {'code': code, 'token': sem['token']}))['token'] == a['token']   # asking twice: same seat
        status, body = handle(data, 'again', {'code': code, 'token': 'x' * 24})
        assert status == 400, body
        # the teacher runs the game without a seat: the new lobby is hers too
        adm = ok(handle(data, 'new', {'name': 'Juf Anna', 'bots': [], 'secs': 90, 'admin': True}))
        ana = ok(handle(data, 'join', {'code': adm['code'], 'name': 'Ana'}))
        ok(handle(data, 'join', {'code': adm['code'], 'name': 'Bo'}))
        ok(handle(data, 'start', {'code': adm['code'], 'token': adm['token']}))
        end_now(data, adm['code'])
        t = ok(handle(data, 'again', {'code': adm['code'], 'token': adm['token']}))
        lob = page(data, t['code'], t['token'])
        assert lob['admin'] and lob['host'] and [s['name'] for s in lob['seats']] == ['Ana', 'Bo'], lob
        assert page(data, t['code'], ok(handle(data, 'again', {'code': adm['code'], 'token': ana['token']}))['token'])['you'] == 0
    print('again ok')


def kick_check():
    """Bart 12-09: "the boot player option for the host/teacher". In the lobby the seat goes; in a game a bot takes it.
    The player who was taken out gets a page that says so (and can't play on)."""
    with tempfile.TemporaryDirectory() as d:
        data = Path(d)
        host = ok(handle(data, 'new', {'name': 'Juf Anna', 'bots': [], 'secs': 90}))
        code = host['code']
        sem = ok(handle(data, 'join', {'code': code, 'name': 'Sem'}))
        ana = ok(handle(data, 'join', {'code': code, 'name': 'Ana'}))
        status, body = handle(data, 'kick', {'code': code, 'token': sem['token'], 'seat': 2})
        assert status == 400 and 'host' in body['error'], body                # only the host
        status, body = handle(data, 'kick', {'code': code, 'token': host['token'], 'seat': 0})
        assert status == 400, body                                              # not yourself
        status, body = handle(data, 'kick', {'code': code, 'token': host['token'], 'seat': 1, 'name': 'Ana'})
        assert status == 400, body                                              # the list moved: not Sem by mistake
        lob = ok(handle(data, 'kick', {'code': code, 'token': host['token'], 'seat': 1, 'name': 'Sem'}))
        assert [s['name'] for s in lob['seats']] == ['Juf Anna', 'Ana'], lob['seats']
        assert 'gone' in page(data, code, sem['token'])
        status, body = handle(data, 'join', {'code': code, 'token': sem['token'], 'name': 'Sem'})
        assert status == 400 and 'took you out' in body['error'], body          # a reload doesn't bring them back
        assert ok(handle(data, 'join', {'code': code, 'name': 'Sem'}))['token'] != sem['token']   # from the list: a new seat
        ok(handle(data, 'start', {'code': code, 'token': host['token']}))
        i = next(i for i, m in enumerate(merchants.load(data, code).table.meta) if m.get('token') == ana['token'])
        g = ok(handle(data, 'kick', {'code': code, 'token': host['token'], 'seat': i}))
        t = merchants.load(data, code).table
        assert i not in t.humans and not t.meta[i].get('token') and 'gone' in page(data, code, ana['token'])
        status, body = handle(data, 'act', {'code': code, 'token': ana['token'], 'action': {'type': 'end'}})
        assert status == 400, body
        assert g['teams'][i]['name'] == 'Ana (bot)', g['teams'][i]['name']
    print('kick ok')


def economy_check():
    """Bart 12-09 after a game won 142 to 50: one dealt objective, only the goods it needs, one delivery and one special
    card a turn, the bank takes 4."""
    from collections import Counter
    from play import BANK, Nope, Table
    from polosim import ANIMAL, DELIVER_COINS, DIST, EDGES, NEAR, VALUE, level, obj_pay

    def nope(a):
        try:
            tb.act(a)
        except Nope:
            return
        raise AssertionError(f'allowed {a}')

    seats = [{'kind': 'human', 'name': n, 'token': n * 20} for n in 'AB']
    tb = Table(seats, 21)
    tb.opt.actions = 0
    assert all(len(t.objs) == 1 for t in tb.teams) and not getattr(tb, 'draft', None)
    assert all(level(t.objs[0]) == 0 and DIST[t.town][t.objs[0][0]] >= NEAR for t in tb.teams)   # easy, never close by
    while tb.phase() == 'draw':
        tb.act({'type': 'draw', 'i': None})
    me = tb.you
    me.coins = 30
    to = next(x for x, land, n in EDGES[me.town] if land != 'water')
    me.objs = [(to, Counter(glass=2))]
    nope({'type': 'goods', 'good': 'jade'})                # not on the card
    tb.stock[me.town]['glass'] = 5
    me.coins = VALUE['glass'] - 1
    nope({'type': 'goods', 'good': 'glass'})               # goods cost coins (Bart 12-09 play test: "Coins")
    me.coins, boats = 30, me.hand['boat']
    tb.act({'type': 'goods', 'good': 'glass'})             # 1 glass from the start + 1 bought: the cargo is complete
    assert me.coins == 30 - VALUE['glass'] and me.hand['boat'] == boats
    nope({'type': 'goods', 'good': 'glass'})               # no spares
    specs, coins = sum(me.spec.values()), me.coins
    tb.act({'type': 'special'})                            # blind, the top card of the deck (Bart 12-09)
    assert tb.opt.knight == 6 and me.coins == coins - 6 and sum(me.spec.values()) == specs + 1
    nope({'type': 'special'})                              # one a turn
    me.hand = Counter({a: BANK - 1 for a in ('horse', 'camel', 'donkey', 'boat')})
    nope({'type': 'bank', 'give': 'horse', 'get': 'boat'})
    coins, pay = me.coins, obj_pay((to, Counter(glass=2)), tb.opt.far)
    tb.act({'type': 'move', 'to': to})                     # arrives and delivers: points and some coins (Bart 12-09)
    assert me.deliveries == 1 and len(me.objs) == 1 and me.objs[0][0] != to and tb.delivered
    assert me.pts == pay and DELIVER_COINS == 5 and me.coins == coins + DELIVER_COINS and tb.score(me)[0] == pay
    assert next(x for x in reversed(tb.steps_()) if x['kind'] == 'deliver')['coins'] == DELIVER_COINS
    assert level(me.objs[0]) == 1 and DIST[to][me.objs[0][0]] >= NEAR     # then the mid pile
    assert sum(me.spec.values()) == specs + 2 and tb.phase() == 'act'   # the reward card came blind: nothing to choose
    back = EDGES[to][0]                                    # moving is always allowed (Bart 12-09), a second delivery waits
    me.hand[ANIMAL[back[1]]] += back[2]
    tb.act({'type': 'move', 'to': back[0], 'land': back[1]})
    assert me.town == back[0] and me.deliveries == 1
    dealt = [x for x in tb.steps_() if x['kind'] == 'dealt' and x['who'] == me.i][-1]
    assert dealt['town'] == me.objs[0][0]
    tb.seat_i = 1 - me.i
    assert tb.seen(dealt)['town'] is None                  # the others don't see your card
    print('economy ok')


def sell_check():
    """Bart 12-17, game C85N stuck broke after the robber in Kayseri: any transport card sells to the bank for 1 coin,
    in any town, without using an action (3 sales buy one spice)."""
    from collections import Counter
    from play import SELL, Nope, Table

    seats = [{'kind': 'human', 'name': n, 'token': n * 20} for n in 'AB']
    tb = Table(seats, 21)
    try:
        tb.act({'type': 'sell', 'animal': 'boat'})
        raise AssertionError('sold before the draws')
    except Nope:
        pass
    while tb.phase() == 'draw':
        tb.act({'type': 'draw', 'i': None})
    me = tb.you
    me.coins, me.hand, acts, stack = 0, Counter(boat=3), tb.act_left(), len(tb.stack) + len(tb.discard)
    for _ in range(3):
        tb.act({'type': 'sell', 'animal': 'boat'})
    assert SELL == 1 and me.coins == 3 and not me.hand['boat'] and tb.act_left() == acts
    assert len(tb.stack) + len(tb.discard) == stack + 3 and tb.page()['sell'] == SELL
    try:
        tb.act({'type': 'sell', 'animal': 'boat'})
        raise AssertionError('sold a card it does not hold')
    except Nope:
        pass
    print('sell ok')


def bot_sell_check():
    """Bart 12-17 "make the bots sell cards too": a broke bot sells its most-held kind (keeping 2) to buy its goods."""
    from collections import Counter
    from play import Table
    from polosim import KEEP

    tb = Table([{'kind': 'human', 'name': 'A', 'token': 'A' * 20}], 5)
    tb.opt.actions = 0
    t = tb.teams[0]
    t.town, t.objs, t.carry = 'tabriz', [('venice', Counter(jade=1))], Counter()
    tb.stock['tabriz']['jade'], t.coins, t.hand = 3, 0, Counter(boat=5, horse=1)
    assert tb.buy_goods(t) == 1 and t.carry['jade'] == 1 and t.coins == 0 and t.hand == Counter(boat=4, horse=1)
    t.carry, t.coins, t.hand = Counter(), 0, Counter(boat=KEEP, horse=1)
    assert tb.buy_goods(t) == 0 and t.hand == Counter(boat=KEEP, horse=1)      # nothing spare: keeps its cards
    print('bot sell ok')


def jade_check():
    """Bart 12-17: jade was 4 coins from one market and a card could ask 3: every good costs 1 coin now, 1 jade a card at most."""
    from play import Table
    from polosim import PRODUCERS, VALUE

    tb = Table([{'kind': 'human', 'name': 'A', 'token': 'A' * 20}], 5)
    assert set(VALUE.values()) == {1} and PRODUCERS['tabriz'][1] == 3
    objs = [o for pile in tb.piles for o in pile] + [o for t in tb.teams for o in t.objs]
    assert objs and all(o[1]['jade'] <= 1 for o in objs)
    print('jade ok')


def actions_check():
    """Bart 12-09 (test): 2 actions a turn. Buying, a trade, taking a town and playing a special card use one;
    travel and free passages are free; bots keep to it too."""
    from collections import Counter
    from play import ACTIONS, Nope, Table
    from polosim import ANIMAL, EDGES

    seats = [{'kind': 'human', 'name': n, 'token': n * 20} for n in 'AB']
    tb = Table(seats, 31)
    assert tb.opt.actions == ACTIONS == 2
    while tb.phase() == 'draw':
        tb.act({'type': 'draw', 'i': None})
    me = tb.you
    me.coins, me.spec = 40, Counter(thief=1, pass_mountains=1)
    assert tb.page()['acts'] == [2, 2]
    to = next(x for x, land, n in EDGES[me.town] if land != 'water')
    me.objs = [(to, Counter(glass=3))]
    tb.stock[me.town]['glass'] = 5
    tb.act({'type': 'goods', 'good': 'glass'})
    assert tb.page()['acts'] == [1, 2]
    tb.act({'type': 'thief', 'target': 1 - me.i})
    assert tb.page()['acts'] == [0, 2]
    try:
        tb.act({'type': 'goods', 'good': 'glass'})
        raise AssertionError('a third action went through')
    except Nope:
        pass
    _, land, n = next(e for e in EDGES[me.town] if e[0] == to and e[1] != 'water')
    me.hand[ANIMAL[land]] += n
    tb.act({'type': 'move', 'to': to, 'land': land})            # travel is free
    assert me.town == to and tb.page()['acts'] == [0, 2]
    tb.act({'type': 'end'})
    bots = Table([{'kind': 'human', 'name': 'A', 'token': 'A' * 20}] + [{'kind': 'bot', 'persona': p} for p in ('han', 'warlord')], 32)
    for t in bots.teams:                                         # a bot turn: never more than 2 actions
        if t.i not in bots.humans:
            t.coins, t.spec = 40, Counter(thief=1, saboteur=1, knight=3)
            bots.turn(t)
            assert bots.acts <= 2, bots.acts
    bot = next(t for t in bots.teams if t.i not in bots.humans)    # a knight with no action left: no crash, road stays shut
    road = frozenset((bot.town, EDGES[bot.town][0][0]))
    bots.acts, bots.block, bot.spec = 2, road, Counter(knight=1)
    assert bots.clear(bot) is None and bots.block == road and bot.spec['knight'] == 1
    print('actions ok')


if __name__ == '__main__':
    t0 = time.time()
    avatars_check()
    leave_check()
    admin_check()
    again_check()
    kick_check()
    open_games_check()
    cards_check()
    rules_check()
    economy_check()
    actions_check()
    sell_check()
    jade_check()
    bot_sell_check()
    for seed in range(6):
        f = game(seed)
        print('game', seed, 'over in round', f['round'], 'scores', [t['score'] for t in f['teams']],
              'swaps', sum(1 for e in f['events'] if ' trades ' in e))
    f = game(99, call=cli)       # once the whole way through the process the web server runs
    print('cli game over, round', f['round'], f'({time.time() - t0:.0f} s)')
    print('ok')
