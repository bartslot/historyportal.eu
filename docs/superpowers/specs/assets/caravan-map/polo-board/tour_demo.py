"""The walkthrough: its script, its narration and the game it plays, saved as web/tour.json (no server during the tour).

    python3 tour_demo.py            the pages and the script into web/tour.json
    python3 tour_demo.py --voice    also speaks every line that has no audio yet (ElevenLabs, George, British)

The pages are real ones from the engine. A line's audio file is named after its text, so changing a line in TOUR and
running --voice again records only that line.

Bart, 2026-12-07: "show the game how it is played.. where things are and how you can win". The tour renders these
pages with the game's own code: your draw step, the same turn after two cards, and a road you travel.
"""
from __future__ import annotations

import hashlib
import json
import os
import random
import shutil
import sys
import urllib.request
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[6] / 'resources/merchants/engine'   # the game's one copy (deployed)
sys.path.insert(0, str(ENGINE))
from play import WEB, Table

MEDIA = Path.home() / 'BartsMedia/historyportal/topics/caravan-game/v4'

VOICES = MEDIA / 'tour'                       # the narration, kept with the game's other media; bundled into web/tour/
VOICE = 'JBFqnCBsd6RMkjVDRZzb'                # ElevenLabs "George": British, warm storyteller (never an American voice)
ENV = Path.home() / 'BartsAutomation/BartsDev/apps/historyportal.eu/.env'

# Bart 2026-12-07: "show UI right away, and show the game how it is played.. where things are and how you can win. Use step
# based system. Choose Cards > move / trade / play Special cards > end turn." One line per spot on the screen, said to a
# child at a school laptop: short sentences, the thing on the screen first, no game words before they are shown.
# (id, what lights up, which page shows, what moves, the line)
TOUR = [
    ('map', '#sheet', 'draw', None,
     'This is the Silk Road, from Venice all the way to Hormuz. You are a merchant with a caravan. '
     'After fifteen rounds, the merchant with the most points wins.'),
    ('you', '#youseat', 'draw', None,
     'This is you, and this number is your points. Every coin is a point. Every capital city you own is worth two more, '
     'and gives you a transport card every turn.'),
    ('objective', '#objective', 'draw', None,
     'These are your two objectives. At the start, everyone takes turns to pick two. Each card shows a city and the goods it '
     'wants. Buy those goods, carry them there, and you get paid in coins and a special card.'),
    ('steps', '#steps', 'draw', None,
     'Every turn has three steps, and you can always see them up here. Take cards, then travel and trade, then end your turn.'),
    ('draw', '#drawpanel', 'draw', 'draw',
     'Step one: a surprise card from the stack comes to you by itself. Then pick two more: cards you can see, or more '
     'surprises from the stack.'),
    ('hand', '#hand', 'act', None,
     'These are your transport cards. The colour of a road tells you which card it needs: green for a horse, '
     'grey for a donkey, orange for a camel, and blue for a boat. A long road costs two cards.'),
    ('travel', '#sheet', 'act', 'walk',
     'Step two. A town with a ring around it is one you can reach. Click it, and your caravan sets off.'),
    ('trade', '#here', 'act', None,
     'Trade here too. Buy goods, sell a spare card, or take the city with your knights. '
     'Travel and trade in any order, as much as you like, until the clock runs out.'),
    ('special', '#forsale', 'act', None,
     'Special cards cost three coins each. A knight helps you take a capital. A free passage lets you cross one kind of land '
     'for free that turn. The thief steals a card, and the saboteur blocks a road.'),
    ('swap', '#tradebtn', 'act', None,
     'On your turn you can also swap cards with the other players. Press Trade and make them an offer.'),
    ('end', '#endbtn', 'act', None,
     'Step three: press End turn. If the clock runs out first, your turn ends anyway.'),
    ('robber', '#robtrack', 'act', None,
     'Watch the robber. He comes every six rounds. Be in a capital that somebody owns, or you lose half your coins.'),
    ('win', None, 'act', None,
     "That's it. Deliver goods, take capitals and keep clear of the robber. Most points after fifteen rounds wins. Good luck."),
]

SEATS = [{'kind': 'human', 'name': 'You', 'token': 'tour', 'ava': 0}, {'kind': 'bot', 'persona': 'han', 'ava': 7},
         {'kind': 'bot', 'persona': 'traveller', 'ava': 4}]       # each with a merchant from ava/ (Bart 12-07)


def page(t: Table, i: int) -> dict:
    """A page as merchants.py serves it, without a clock or a replay (the tour is not a live game)."""
    p = {'code': 'TOUR', 'v': 0, 'host': False, 'lobby': False, **t.state(i), 'steps': [], 'stepn': 0, 'deadline': None, 'secs': 0}
    return json.loads(json.dumps(p))        # a snapshot: the page holds the live row list, which the next draw changes


def build(seed: int) -> dict | None:
    t = Table(SEATS, seed)
    me = next(i for i, x in enumerate(t.meta) if x['kind'] == 'human')
    while t.state(me)['phase'] == 'objective':          # the opening pick: everyone takes 2, in turns
        t.act({'type': 'objective', 'i': 0})
    draw = page(t, me)
    if draw['phase'] != 'draw' or draw['cur'] != me:
        return None
    shop = set(draw['srow'])           # the special cards the line names: knight, a free passage, thief or saboteur
    if 'knight' not in shop or not any(k.startswith('pass_') for k in shop) or not shop & {'thief', 'saboteur'}:
        return None
    while t.state(me)['phase'] == 'draw':      # 1 card came by itself, 2 to pick (Bart 2026-12-07)
        t.act({'type': 'draw', 'i': 0})
    act = page(t, me)
    road = next((r for r in act['reach'] if r['ok'] and not r['blocked']), None)
    if road is None:
        return None
    t.act({'type': 'move', 'to': road['to']})
    travel = next((s for s in t.state(me)['steps'][::-1] if s['kind'] == 'travel' and s['who'] == me), None)
    return {'draw': draw, 'act': act, 'travel': travel} if travel else None


def check(p: dict) -> None:
    """The script says numbers out loud: stop when the rules change under it."""
    said = {'rounds': (p['rounds'], 15), 'robber': (p['robber']['every'], 6), 'price': (p['price'], 3), 'capital': (p['cappts'], 2),
            'robbed': (p['robber']['rob'], 50), 'picks': (p['draws_left'], 2)}
    wrong = {k: v for k, v in said.items() if v[0] != v[1]}
    if wrong:
        raise SystemExit(f'the script no longer matches the rules (game, script): {wrong}')


def audio_name(tid: str, text: str) -> str:
    return f'{tid}-{hashlib.sha1(f"{VOICE}|{text}".encode()).hexdigest()[:8]}.mp3'


def api_key() -> str:
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key and ENV.exists():
        key = next((ln.split('=', 1)[1].strip().strip('"\'') for ln in ENV.read_text().splitlines()
                    if ln.startswith('ELEVENLABS_API_KEY=')), None)
    if not key:
        raise SystemExit('no ELEVENLABS_API_KEY in the environment or the app .env')
    return key


def speak(text: str, out: Path, key: str) -> None:
    req = urllib.request.Request(
        f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_64',
        data=json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2',
                         'voice_settings': {'stability': .5, 'similarity_boost': .75, 'style': .15}}).encode(),
        headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    with urllib.request.urlopen(req, timeout=120) as r:
        out.write_bytes(r.read())


def voice(steps: list) -> None:
    VOICES.mkdir(parents=True, exist_ok=True)
    key = None
    for st in steps:
        f = VOICES / st['audio']
        if not f.exists():
            key = key or api_key()
            speak(st['text'], f, key)
            print(f'  spoke {f.name} ({f.stat().st_size // 1024} KB)')


def main() -> None:
    steps = [{'id': i, 'target': tg, 'page': pg, 'do': do, 'text': tx, 'audio': audio_name(i, tx)} for i, tg, pg, do, tx in TOUR]
    if '--voice' in sys.argv:
        voice(steps)
    (WEB / 'tour').mkdir(parents=True, exist_ok=True)
    for old in (WEB / 'tour').glob('*.mp3'):     # a changed line leaves its old recording behind
        if old.name not in {st['audio'] for st in steps}:
            old.unlink()
    for st in steps:
        if (VOICES / st['audio']).exists():
            shutil.copy(VOICES / st['audio'], WEB / 'tour' / st['audio'])
        else:
            st['audio'] = None                   # no recording yet: the tour shows the line and waits as long as reading takes
    for seed in random.Random(7).sample(range(10**6), 2000):
        demo = build(seed)
        if demo:
            check(demo['draw'])
            out = WEB / 'tour.json'
            out.write_text(json.dumps({**demo, 'steps': steps}, separators=(',', ':')))
            print(f'wrote {out} (seed {seed}, {out.stat().st_size // 1024} KB, travel {demo["travel"]["frm"]} -> {demo["travel"]["to"]}, '
                  f'{sum(1 for x in steps if x["audio"])}/{len(steps)} lines spoken)')
            return
    raise SystemExit('no seed gave a draw turn with a road to travel')


if __name__ == '__main__':
    main()
