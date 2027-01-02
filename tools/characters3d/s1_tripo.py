#!/usr/bin/env python3
"""Tripo v3, one character: python3 s1_tripo.py <env file> <in dir> <out dir> balance|check|model|parts|rig --cap <credits bart approved>
<in dir> holds front.png, left.png, back.png, right.png. The key (TRIPO) is read from the env file and never printed.
Runs already in <out dir>/tasks.json are not paid twice. Runs on the Mac: Tripo's address is blocked from the cloud."""
import json, mimetypes, os, sys, time, urllib.request, uuid

API = 'https://openapi.tripo3d.ai/v3'
CAP = int(sys.argv[sys.argv.index('--cap') + 1]) if '--cap' in sys.argv else 0
COST = {'model': 55, 'parts': 75, 'rig': 25}
VIEWS = {k: k + '.png' for k in ('front', 'left', 'back', 'right')}


def key(path):
    for line in open(path):
        if line.startswith('TRIPO='):
            return line.split('=', 1)[1].strip().strip('"\'')
    sys.exit('no TRIPO in the env file')


def call(method, path, body=None, headers=None):
    h = {'Authorization': 'Bearer ' + KEY, **(headers or {})}
    if isinstance(body, dict):
        body, h['Content-Type'] = json.dumps(body).encode(), 'application/json'
    try:
        with urllib.request.urlopen(urllib.request.Request(API + path, body, h, method=method), timeout=120) as r:
            return json.load(r)['data']
    except urllib.error.HTTPError as e:
        sys.exit(f'{path}: HTTP {e.code} {e.read().decode()[:400]}')


def upload(path):
    b = uuid.uuid4().hex
    head = (f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="{os.path.basename(path)}"\r\n'
            f'Content-Type: {mimetypes.guess_type(path)[0]}\r\n\r\n').encode()
    data = head + open(path, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
    return call('POST', '/files', data, {'Content-Type': f'multipart/form-data; boundary={b}'})['file_token']


def run(step, path, body):
    if step not in tasks:
        spent = sum(COST[s] for s in tasks)
        if spent + COST[step] > CAP:
            sys.exit(f'{step} would pass the cap of {CAP} credits')
        tasks[step] = call('POST', path, body)['task_id']
        json.dump(tasks, open(LOG, 'w'), indent=1)
    for _ in range(300):
        t = call('GET', '/tasks/' + tasks[step])
        if t['status'] == 'success':
            break
        if t['status'] in ('failed', 'cancelled'):
            sys.exit(f"{step}: {t['status']} {t.get('error_message')}")
        time.sleep(3)
    else:
        sys.exit(f'{step}: still {t["status"]}; run again, it will not be paid twice')
    print(step, 'credits', t.get('credits_consumed'))
    for name, url in t['output'].items():
        if isinstance(url, str) and url.startswith('http'):
            ext = os.path.splitext(url.split('?')[0])[1]
            urllib.request.urlretrieve(url, os.path.join(OUT, f'{step}-{name}{ext}'))
            print(' ', f'{step}-{name}{ext}')


ENV, IN, OUT, step = sys.argv[1:5]
KEY = key(ENV)
os.makedirs(OUT, exist_ok=True)
LOG = os.path.join(OUT, 'tasks.json')
tasks = json.load(open(LOG)) if os.path.exists(LOG) else {}
if step == 'balance':
    b = call('GET', '/account/balance')
    print({k: b.get(k) for k in ('balance', 'frozen')})
elif step == 'check':
    print([os.path.getsize(os.path.join(IN, f)) for f in VIEWS.values()])
elif step in ('model', 'parts'):
    body = {'model': 'v3.5-20261108', 'geometry_quality': 'detailed', 'upscale': True}
    body.update({'texture': True, 'pbr': False, 'delight': True} if step == 'model'
                else {'texture': False, 'pbr': False, 'generate_parts': True})
    if step not in tasks:
        body['inputs'] = [{k: upload(os.path.join(IN, f))} for k, f in VIEWS.items()]
    run(step, '/generation/multiview-to-model', body)
elif step == 'rig':
    run(step, '/animations/rig', {'input': tasks['model'], 'model': 'v3.0-20260909', 'spec': 'mixamo'})
