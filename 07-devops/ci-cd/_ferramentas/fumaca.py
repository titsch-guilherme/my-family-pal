#!/usr/bin/env python3
"""Smoke test of an environment right after a deploy (07-devops/ci-cd §4; code review cr01, TRV-011).

Only the standard library, no secret, no user data: it reads what any visitor reads. Run from the repository root:

    python3 -I 07-devops/ci-cd/_ferramentas/fumaca.py https://dev.my-family-pal.com --env dev
    python3 -I 07-devops/ci-cd/_ferramentas/fumaca.py https://my-family-pal.com --env prod
    python3 -I 07-devops/ci-cd/_ferramentas/fumaca.py https://admin.dev.my-family-pal.com --env dev --site backoffice

Checks, each retried a few times (a CDN or Amplify may take a moment to serve the new version):
- the landing (`/`), the web-app (`/app/`) and a deep link of the web-app (`/app/<route>`, SPA fallback) answer 200
  with text/html;
- `/app/config.json` answers 200, is JSON and names the expected environment;
- the API answers on the public path: an unauthenticated query of the identity service is refused with 401 (the route
  and its authorizer exist). The service `GET /health` is not public yet (PQ-142).
With `--site backoffice` it checks the dashboard of the operators with its management API and its MCP server, in the same way.

Exit code 1 when a check fails.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.request

ATTEMPTS = 5
WAIT_SECONDS = 15
TIMEOUT_SECONDS = 20
USER_AGENT = 'mfp-ci-smoke/1.0'


def fetch(url: str) -> tuple[int, str, bytes]:
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT, 'Cache-Control': 'no-cache'})
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            return response.status, response.headers.get('Content-Type', ''), response.read()
    except urllib.error.HTTPError as error:
        return error.code, error.headers.get('Content-Type', '') if error.headers else '', error.read()


def html(status: int, content_type: str, _body: bytes, _env: str) -> str | None:
    if status != 200:
        return f'status {status}, expected 200'
    if 'text/html' not in content_type:
        return f'Content-Type {content_type!r}, expected text/html'
    return None


def config(status: int, _content_type: str, body: bytes, env: str) -> str | None:
    if status != 200:
        return f'status {status}, expected 200'
    try:
        data = json.loads(body)
    except ValueError:
        return 'not JSON'
    if data.get('environment') != env:
        return f'environment {data.get("environment")!r}, expected {env!r}'
    return None


def unauthorized(status: int, _content_type: str, _body: bytes, _env: str) -> str | None:
    return None if status == 401 else f'status {status}, expected 401 (route and authorizer)'


def mcp_metadata(status: int, _content_type: str, body: bytes, _env: str) -> str | None:
    if status != 200:
        return f'status {status}, expected 200'
    try:
        data = json.loads(body)
    except ValueError:
        return 'not JSON'
    if not str(data.get('resource', '')).endswith('/mcp') or not data.get('authorization_servers'):
        return 'no resource or authorization server'
    return None


BACKOFFICE_CHECKS = (
    ('backoffice', '/', html),
    ('backoffice deep link', '/auth/sign-in', html),
    ('backoffice config', '/config.json', config),
    ('management API (no token)', '/api/backoffice/v1/queries/AdminGetMyOperator', unauthorized),
    ('MCP server (no token)', '/mcp', unauthorized),
    ('MCP server sign-in document', '/.well-known/oauth-protected-resource/mcp', mcp_metadata),
)
CHECKS = (
    ('landing', '/', html),
    ('web-app', '/app/', html),
    ('web-app deep link', '/app/family', html),
    ('web-app config', '/app/config.json', config),
    ('API (identity, no token)', '/api/family/v1/queries/GetMyContext', unauthorized),
)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('origin', help='Origin of the environment, e.g. https://dev.my-family-pal.com')
    parser.add_argument('--env', required=True, choices=('dev', 'prod'), help='Expected environment in config.json')
    parser.add_argument('--site', choices=('app', 'backoffice'), default='app', help='Which site the origin serves')
    args = parser.parse_args()
    checks = BACKOFFICE_CHECKS if args.site == 'backoffice' else CHECKS
    origin = args.origin.rstrip('/')
    if not origin.startswith('https://'):
        print('error: the origin must be https://', file=sys.stderr)
        return 1

    failures = 0
    for name, path, check in checks:
        problem: str | None = 'not run'
        for attempt in range(1, ATTEMPTS + 1):
            try:
                problem = check(*fetch(origin + path), args.env)
            except (urllib.error.URLError, TimeoutError, OSError) as error:
                problem = f'no answer ({error})'
            if problem is None or attempt == ATTEMPTS:
                break
            time.sleep(WAIT_SECONDS)
        if problem is None:
            print(f'ok    {name}: {path}')
        else:
            failures += 1
            print(f'FAIL  {name}: {path}: {problem}')
    print(f'{len(checks) - failures} of {len(checks)} checks passed')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
