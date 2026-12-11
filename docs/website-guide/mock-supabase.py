"""Stand-in Supabase for guide screenshots: a demo admin/member and no customer data."""
import json, re, sys
import pathlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

UID = '00000000-0000-4000-8000-000000000008'
USER = {'id': UID, 'aud': 'authenticated', 'role': 'authenticated', 'email': 'demo@space8.com.hk', 'phone': '85290000000',
        'app_metadata': {'provider': 'email'}, 'user_metadata': {}, 'identities': [], 'created_at': '2026-11-01T00:00:00Z'}
# Public price and rule settings, as shown on the website.
CONFIG = {
    'pricing_rates': {'morning': {'base': 88, 'timeRange': '06:00-12:00'}, 'afternoon': {'base': 98, 'timeRange': '12:00-18:00'}, 'evening': {'base': 108, 'timeRange': '18:00-24:00'}},
    'tiers': [{'id': 'amateur', 'minPts': 0, 'discount': 1, 'multiplier': 1}, {'id': 'century', 'minPts': 800, 'discount': 1, 'multiplier': 1.5}, {'id': 'maximum', 'minPts': 6000, 'discount': 1, 'multiplier': 2}],
    'site': {'currency': 'HKD', 'maxHours': 8, 'openHour': 6, 'closeHour': 24},
    'booking_rules': {'max_hours': 12, 'min_hours': 1, 'midnight_cap_hour': 2, 'allow_cross_midnight': True, 'lock_duration_seconds': 300},
}
TABLES = {
    'admin_users': [{'id': UID, 'user_id': UID, 'email': USER['email'], 'role': 'super_admin', 'invite_status': 'active', 'is_active': True, 'theme_preference': 'dark'}],
    'users': [{'id': UID, 'display_name': 'DEMO', 'email': USER['email'], 'phone': '85290000000', 'tier': 'amateur', 'points': 320, 'member_code': 'SPACE8-DEMO-0001', 'gender': None, 'birthday_set': True, 'created_at': USER['created_at'], 'status': 'active'}],
    'user_password_status': [{'user_id': UID, 'password_set': True}],
    'config': [{'key': k, 'value': v} for k, v in CONFIG.items()],
}

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import versions  # noqa: E402

_beta = set(json.loads((pathlib.Path(__file__).resolve().parent / 'version-status.json').read_text())['beta'])
TABLES['app_versions'] = [
    {**v, 'id': v['version'], 'released_at': '2099-01-01T00:00:00Z' if v['version'] in _beta else v['released_at'] or v['date'][:4] + '-' + v['date'][4:6] + '-' + v['date'][6:] + 'T00:00:00Z'}
    for v in versions.load()
]

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, code, body, headers=()):
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Access-Control-Allow-Methods', '*')
        for k, v in headers:
            self.send_header(k, v)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

    def handle_any(self):
        length = int(self.headers.get('Content-Length') or 0)
        if length:
            self.rfile.read(length)
        url = urlparse(self.path)
        signed_in = 'demo-token' in (self.headers.get('Authorization') or '')
        if self.command == 'OPTIONS':
            return self.reply(200, {})
        if url.path.startswith('/auth/v1/user'):
            return self.reply(200, USER) if signed_in else self.reply(401, {'message': 'no session'})
        m = re.match(r'/rest/v1/([a-z0-9_]+)$', url.path)
        if not m:
            if url.path.endswith('/check_rate_limit'):
                return self.reply(200, True)
            return self.reply(200, {} if '/rpc/' in url.path else [])
        rows = TABLES.get(m.group(1), [])
        for column, values in parse_qs(url.query).items():
            if column in ('key', 'email') and values[0].startswith('eq.'):
                rows = [r for r in rows if r.get(column) == values[0][3:]]
        count = [('Content-Range', f'0-{max(len(rows) - 1, 0)}/{len(rows)}')]
        if 'vnd.pgrst.object' in (self.headers.get('Accept') or ''):
            if rows:
                return self.reply(200, rows[0], count)
            return self.reply(406, {'code': 'PGRST116', 'message': 'no rows', 'details': 'Results contain 0 rows'})
        return self.reply(200, rows, count)

    do_GET = do_POST = do_PATCH = do_PUT = do_DELETE = do_HEAD = do_OPTIONS = handle_any

ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 54329), Handler).serve_forever()
