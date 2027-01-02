#!/usr/bin/env python3
"""One character from Tripo's model to a page you can turn:
  python3 make.py characters/marco-polo.json <work dir> --model tripo.glb --body mpfb.glb [--media ~/BartsMedia/historyportal] [--from sculpt]
Steps run in order and are skipped when nothing they read has changed. Each one is checked before the next starts."""
import argparse, base64, hashlib, json, os, re, shutil, subprocess, sys, time
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('character'); a.add_argument('work'); a.add_argument('--model', required=True); a.add_argument('--body', required=True)
a.add_argument('--media'); a.add_argument('--from', dest='start', choices=['body', 'import', 'sculpt', 'expressions', 'hands', 'build', 'page', 'pictures'])
a = a.parse_args()
CH, W = Path(a.character).resolve(), Path(a.work).resolve()
MODEL, BODY = Path(a.model).resolve(), Path(a.body).resolve()
C = json.load(open(CH)); W.mkdir(parents=True, exist_ok=True)
ENV = {**os.environ, 'CHARACTER': str(CH)}
forced = False
USED = W / 'inputs.json'                                            # which files the results in this folder came from
given = {k: hashlib.sha256(f.read_bytes()).hexdigest() for k, f in (('character', CH), ('model', MODEL), ('body', BODY))}
was = json.load(open(USED)) if USED.exists() else {}                 # file times alone miss a switch to an older file
other = {f for k, f in (('character', CH), ('model', MODEL), ('body', BODY)) if was.get(k) != given[k]}
if other: USED.unlink(missing_ok=True)                              # written again once the build is through


def stop(msg): sys.exit(f'STOP: {msg}')


def step(name, cmd, reads, writes, check=None):
    global forced
    forced = forced or a.start == name
    outs = [W / f for f in writes]; ins = [Path(r) if os.path.isabs(str(r)) else W / r for r in reads]
    if not forced and not (other & set(ins)) and all(o.exists() for o in outs) and min(o.stat().st_mtime for o in outs) >= max(i.stat().st_mtime for i in ins):
        if check: check()                                            # a result that was refused before is refused again
        print(f'{name:12} up to date'); return
    t = time.time(); r = subprocess.run([str(x) for x in cmd], cwd=W, env=ENV, capture_output=True, text=True)
    (W / f'{name}.log').write_text(r.stdout + r.stderr)
    if r.returncode or not all(o.exists() for o in outs) or 'Traceback' in r.stderr: stop(f'{name} failed, see {W / (name + ".log")}\n{r.stderr[-900:]}')
    for o in outs: os.utime(o)
    if check: check()
    print(f'{name:12} {time.time() - t:5.0f} s')


def ok_import():
    d = np.load(W / 'mesh0.npz'); v = d['v']
    if v[:, 2].max() - v[:, 2].min() < .7 or abs(v[:, 1]).max() < .2: stop('the figure is not upright with its arms out; look at model.blend')
    f = v[(abs(v[:, 2] - .4) < .03) & (abs(v[:, 1]) < .01)]
    if not len(f) or f[:, 0].max() < .02: stop('no face at the standard height: set fit.eyes and fit.turn')


def ok_expr():
    d = np.load(W / 'face.npz')
    if len(d['seam']) < 20: stop('the mouth was hardly cut: check landmarks.mouth_line')
    if not .02 < abs(d['D'][list(d['names']).index('jawOpen')]).max() < .06: stop('the jaw opens too little or too far: check the landmarks')


def ok_build():
    m = json.load(open(W / 'model.json'))
    n = np.bincount(np.frombuffer(open(W / 'model.bin', 'rb').read(), 'u1', m['at']['cls'][1], m['at']['cls'][0]), minlength=8)
    names = ['cloth', 'skin', 'hair', 'belt', 'leather', 'hands', 'mouth', 'eyeballs']; print('             ', dict(zip(names, n.tolist())))
    if n[2] < 3000: stop('almost no hair found: check split.rules')
    if not 12 <= len(m['chains']) <= 60: stop(f"{len(m['chains'])} locks of hair; expected 12 to 60")


py = sys.executable
fit = W / 'import-settings.json'; now = json.dumps({'fit': C['fit'], 'triangles': C['triangles']}, sort_keys=True)
if not fit.exists() or fit.read_text() != now: fit.write_text(now)       # the slow import runs again only when these change
step('body', [py, HERE / 'standard_body.py', BODY], [BODY], ['mpfb.blend', 'mpfb.npz', 'eyeball.npz'])
step('import', [py, HERE / 's2_import.py', MODEL], [MODEL, fit, HERE / 's2_import.py'], ['model.blend', 'mesh0.npz', 'tex.png'], ok_import)
step('sculpt', [py, HERE / 's3_sculpt.py'], ['mesh0.npz', CH, HERE / 's3_sculpt.py'], ['mesh.npz', 'sculpted.blend'])
step('expressions', [py, HERE / 's4_expressions.py'], ['mesh.npz', 'mpfb.npz', HERE / 's4_expressions.py', HERE / 'standard-head.json'], ['face.npz'], ok_expr)
step('hands', [py, HERE / 's5_hands.py'], ['mpfb.npz', CH, HERE / 's5_hands.py'], ['hand.npz'])
step('build', [py, HERE / 's6_build.py'], ['face.npz', 'hand.npz', CH, HERE / 's6_build.py'], ['model.bin', 'model.json', 'tex.webp'], ok_build)
json.dump(given, open(USED, 'w'))

# the page, and the same page as one file that opens without a server
V, S = W / 'viewer', W / 'site'; V.mkdir(exist_ok=True); S.mkdir(exist_ok=True)
for f in (HERE / 'viewer').iterdir(): shutil.copy(f, V / f.name)
if not (V / 'node_modules' / 'three').exists():
    subprocess.run('npm init -y && npm i three@0.187.0 esbuild@0.28.2', shell=True, cwd=V, check=True, capture_output=True)
if subprocess.run(['node', '-e', "require('playwright')"], cwd=V, capture_output=True).returncode:
    subprocess.run('npm i playwright && npx playwright install chromium', shell=True, cwd=V, check=True, capture_output=True)
for f in ('model.bin', 'model.json', 'tex.webp'): shutil.copy(W / f, V / f); shutil.copy(W / f, S / f)
for f in ('main.js', 'wind.js'): shutil.copy(V / f, S / f)
r = subprocess.run('npx esbuild main.js --bundle --minify --format=iife --outfile=app.js', shell=True, cwd=V, capture_output=True, text=True)
if r.returncode: stop(r.stderr)
h = (V / 'site.html').read_text().replace('{{name}}', C['name']); (S / 'index.html').write_text(h)
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
one = re.sub(r'<script type="importmap">.*?</script>', '', h, flags=re.S)
i, j = one.index('  window.__meta=await'), one.index('  const V=window.__view,read')
one = one[:i] + '  window.__meta=' + (W / 'model.json').read_text() + ";const u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));window.__bin=u($('#b').textContent).buffer;window.__tex=await createImageBitmap(new Blob([u($('#t').textContent)],{type:'image/webp'}),{imageOrientation:'flipY'});(0,eval)($('#a').textContent)\n" + one[j:]
one = one.replace('<script type="module">', f'<script type="text/plain" id="b">{b64(W / "model.bin")}</script><script type="text/plain" id="t">{b64(W / "tex.webp")}</script><script type="text/plain" id="a">' + (V / 'app.js').read_text().replace('</script', '<\\/script') + '</script><script type="module">', 1)
(W / f'{CH.stem}.html').write_text(one); print(f'page         {S}, one file: {W / (CH.stem + ".html")}')

# pictures to judge: six expressions, wind, hand, whole figure, and the four views beside the approved sheet
R = W / 'review'; R.mkdir(exist_ok=True); T = W / 'shots'; shutil.rmtree(T, ignore_errors=True); T.mkdir()
face = [[.44, .12, .375], [0, 0, .375]]; J = [dict(at=[.1], wind=0, w=560, h=560, cam=face, face=e, out=f'{T}/e{k}') for k, e in enumerate(['calm', 'joy', 'wonder', 'fear', 'sadness', 'anger'])]
J += [dict(at=[1.2, 2.6], dir=172, wind=.9, w=560, h=560, shot='bust', out=f'{T}/w'), dict(at=[0], wind=0, w=560, h=560, shot='hand', out=f'{T}/hand'), dict(at=[0], wind=0, w=560, h=560, shot='full', out=f'{T}/full')]
pairs = C['compare']['pairs']; J += [dict(at=[0], wind=0, w=560, h=560, cam=p['camera'], fov=p.get('fov', 24), face='calm', out=f'{T}/c{k}') for k, p in enumerate(pairs)]
P = [subprocess.Popen(['node', 'shot.cjs', json.dumps(J[k::3])], cwd=V, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for k in range(3)]
bad = [l for p in P for l in p.communicate()[0].split('\n') if l and 'ms/frame' not in l and 'Driver' not in l]
if bad: stop('the drawing code complains: ' + bad[0])
from PIL import Image
im = lambda n: Image.open(T / f'{n}.jpg').resize((700, 700))
def sheet(rows, out):
    s = Image.new('RGB', (700 * max(map(len, rows)), 700 * len(rows)), 'white')
    for y, r in enumerate(rows):
        for x, q in enumerate(r): s.paste(q, (700 * x, 700 * y))
    s.save(R / out, quality=90); print('picture     ', R / out)
sheet([[im(f'e{k}') for k in range(3)], [im(f'e{k}') for k in range(3, 6)]], 'expressions.jpg')
sheet([[im('w_0000'), im('w_0001'), im('hand'), im('full')]], 'wind-hand-figure.jpg')
if a.media:
    top = []
    for p in pairs:
        x, y, s = p['box']; top.append(Image.open(Path(a.media).expanduser() / C['compare']['root'] / p['sheet']).convert('RGB').crop((x, y, x + s, y + s)).resize((700, 700), 3))
    sheet([top, [im(f'c{k}') for k in range(len(pairs))]], 'beside-the-sheet.jpg')
shutil.rmtree(T)
