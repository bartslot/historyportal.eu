"""One request from the web server: `python3 engine.py DATA_DIR OP` with the JSON body on stdin; prints
{"status": ..., "body": ...}. See merchants.py."""
import json
import sys
from pathlib import Path

from merchants import handle


def main():
    data, op = Path(sys.argv[1]), sys.argv[2]
    try:
        body = json.loads(sys.stdin.read() or '{}')
    except json.JSONDecodeError:
        body = None
    status, out = handle(data, op, body)
    print(json.dumps({'status': status, 'body': out}))


if __name__ == '__main__':
    main()
