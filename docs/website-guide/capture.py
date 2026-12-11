"""Screenshot the website for the guide, with demo data only.

Usage (see README.md for starting the two local servers):
    python3 capture.py            # every page
    python3 capture.py home m-points a-versions
"""
import base64, io, json, pathlib, sys, time

from PIL import Image
from playwright.sync_api import sync_playwright

from content import SECTIONS

HERE = pathlib.Path(__file__).resolve().parent
SHOTS = HERE / 'shots'
BASE = 'http://localhost:3150'
UID = '00000000-0000-4000-8000-000000000008'


def _match(i, day, opp, mine, theirs):
    return {'id': f'm{i}', 'startedAt': f'2026-12-{day:02d}T1{i}:20:00+08:00', 'roomName': 'Room A', 'game': 'chinese8',
            'scoring': 'race', 'finished': True, 'myScore': mine, 'oppScore': theirs, 'won': mine > theirs, 'opponents': [opp]}


MATCHES = [_match(1, 10, 'ALEX', 5, 3), _match(2, 8, 'BEN', 3, 5), _match(3, 6, 'ALEX', 5, 4), _match(4, 3, 'CHLOE', 5, 2)]
API = {
    'points': {'lifetime': 320, 'redeemable': 20, 'convertedPoints': 300, 'depositedToWallet': 30, 'tier': 'amateur', 'blockSize': 100, 'creditsPerBlock': 10},
    'points/transactions': {'items': [
        {'id': 't1', 'source': 'points', 'type': 'booking', 'points': 196, 'createdAt': '2026-12-09T19:00:00+08:00', 'note': 'DEMO', 'depositedHkd': None},
        {'id': 't2', 'source': 'points', 'type': 'signup', 'points': 100, 'createdAt': '2026-11-01T10:00:00+08:00', 'note': 'DEMO', 'depositedHkd': None}], 'nextCursor': None},
    'wallet': {'balance': 30, 'held': 0, 'available': 30, 'memberCode': 'SPACE8-DEMO-0001', 'ledger': {'items': [], 'hasMore': False, 'nextCursor': None}},
    'wallet/offers': {'offers': []},
    'pilot': {'enabled': True, 'stats': {'matches': 28, 'wins': 16, 'winRate': 57, 'longestStreak': 5, 'topOpponent': {'name': 'ALEX', 'matches': 12, 'myWins': 7}}, 'matches': MATCHES, 'photos': []},
    'pilot/insights': {'enabled': True, 'year': 2026, 'monthly': [{'month': 11, 'matches': 6, 'wins': 4, 'winRate': 67}, {'month': 12, 'matches': 5, 'wins': 4, 'winRate': 80}],
                       'recap': {'matches': 28, 'wins': 16, 'bestMonth': 12, 'busiestMonth': 11}, 'rivals': []},
    'pilot/rotations': {'enabled': True, 'rotations': []},
    'pilot/clips': {'enabled': True, 'clips': []},
    'pilot/matches': {'enabled': True, 'matches': MATCHES},
    'pilot/coach': {'ready': True, 'summary': '28 場勝出 16 場，最長連勝 5 場，狀態向上。', 'tips': ['保持每星期打球，進步會更穩定。'], 'source': 'rules', 'generatedAt': '2030-01-01T00:00:00Z'},
}


def stub_member_api(route):
    key = route.request.url.split('/api/member/')[1].split('?')[0]
    if key in API:
        route.fulfill(json=API[key])
    else:
        route.continue_()


def new_context(browser, phone, signed_in):
    size = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True) if phone \
        else dict(viewport={'width': 1280, 'height': 800}, device_scale_factor=1.5)
    context = browser.new_context(locale='zh-HK', timezone_id='Asia/Hong_Kong', **size)
    cookies = [{'name': 'NEXT_LOCALE', 'value': 'zh-HK', 'url': BASE}]
    if signed_in:
        session = {'access_token': 'demo-token', 'refresh_token': 'demo-refresh', 'token_type': 'bearer', 'expires_in': 360000,
                   'expires_at': int(time.time()) + 360000, 'user': {'id': UID, 'email': 'demo@space8.com.hk', 'aud': 'authenticated', 'user_metadata': {}}}
        value = 'base64-' + base64.urlsafe_b64encode(json.dumps(session).encode()).decode().rstrip('=')
        cookies.append({'name': 'sb-127-auth-token', 'value': value, 'url': BASE})
    context.add_cookies(cookies)
    return context


def save(page, name, width):
    image = Image.open(io.BytesIO(page.screenshot())).convert('RGB')
    image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    image.save(SHOTS / f'{name}.jpg', quality=78)


def main(only):
    SHOTS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for section in SECTIONS:
            for entry in section['pages']:
                name = entry['id']
                if not entry.get('shots') or (only and name not in only):
                    continue
                for kind in entry['shots']:
                    phone = kind == 'phone'
                    context = new_context(browser, phone, section['id'] != 'public' or entry.get('signed_in', False))
                    page = context.new_page()
                    if section['id'] == 'member':
                        page.route('**/api/member/**', stub_member_api)
                    page.goto(BASE + entry['url'], timeout=170000)
                    page.wait_for_timeout(3500)
                    page.add_style_tag(content='nextjs-portal{display:none!important}')
                    if section['id'] == 'public':
                        # Scroll through once so scroll-triggered blocks appear.
                        for y in range(0, min(page.evaluate('document.body.scrollHeight'), 9000), 500):
                            page.evaluate(f'window.scrollTo(0,{y})')
                            page.wait_for_timeout(120)
                        page.evaluate('window.scrollTo(0,0)')
                        page.wait_for_timeout(1500)
                    if kind == 'desk2':
                        page.mouse.wheel(0, 900)
                        page.wait_for_timeout(1800)
                    save(page, f'{name}-{kind}', 600 if phone else 1400)
                    context.close()
                print(name, flush=True)
        browser.close()


if __name__ == '__main__':
    main(set(sys.argv[1:]))
