"""Stands in for the Merchants engine in tests: echoes the op and body; {"bad": true} -> 400, {"garbage": true} -> junk."""
import json
import sys

body = json.loads(sys.stdin.read() or '{}')
if body.get('garbage'):
    print('this is not json')
else:
    print(json.dumps({'status': 400 if body.get('bad') else 200, 'body': {'op': sys.argv[2], 'got': body, 'data': sys.argv[1]}}))
