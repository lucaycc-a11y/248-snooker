"""Screenshot the website for the guide, with demo data only.

Usage (see README.md for starting the two local servers):
    python3 capture.py            # every page
    python3 capture.py home m-points a-versions common
"""
import base64, io, json, pathlib, sys, time

from PIL import Image
from playwright.sync_api import sync_playwright

from content import SECTIONS
from parts import COMMON, SECTIONS_BY_PAGE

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


def scroll_through(page):
    """Scroll once so scroll-triggered blocks appear."""
    for y in range(0, min(page.evaluate('document.body.scrollHeight'), 12000), 500):
        page.evaluate(f'window.scrollTo(0,{y})')
        page.wait_for_timeout(120)
    page.evaluate('window.scrollTo(0,0)')
    page.wait_for_timeout(1200)


def open_page(browser, path, phone=False, signed_in=False):
    context = new_context(browser, phone, signed_in)
    page = context.new_page()
    page.goto(BASE + path, timeout=170000)
    page.wait_for_timeout(3500)
    page.add_style_tag(content='nextjs-portal{display:none!important}')
    return context, page


def capture_sections(browser, entry):
    """One thumbnail per named part of a long page."""
    context, page = open_page(browser, entry['url'], signed_in=entry.get('signed_in', False))
    scroll_through(page)
    for number, (locator, offset, *_names) in enumerate(SECTIONS_BY_PAGE[entry['id']], 1):
        element = page.locator(locator).first
        if not element.count():
            print(f"  NOT FOUND {entry['id']} part {number}: {locator}")
            continue
        if offset is None:  # entrance animation never fires headless
            element.evaluate("e => [e, ...e.querySelectorAll('*')].forEach(n => { n.style.setProperty('opacity', '1', 'important'); n.style.setProperty('transform', 'none', 'important') })")
            element.scroll_into_view_if_needed()
            page.wait_for_timeout(2500)
            image = Image.open(io.BytesIO(element.screenshot())).convert('RGB')
            image.resize((900, round(image.height * 900 / image.width)), Image.LANCZOS).save(SHOTS / f"{entry['id']}-part{number}.jpg", quality=78)
            continue
        top, height = element.evaluate('e => [e.getBoundingClientRect().top + window.scrollY, e.getBoundingClientRect().height]')
        for _ in range(0, int(max(top + offset, 0)), 400):  # real wheel events drive scroll stories
            page.mouse.wheel(0, 400)
            page.wait_for_timeout(100)
        page.evaluate(f'window.scrollTo(0,{max(top + offset, 0)})')
        page.wait_for_timeout(1300)
        clip = None
        if offset == 0 and locator != 'body' and 420 <= height < 800:
            clip = {'x': 0, 'y': 0, 'width': 1280, 'height': height}
        save(page, f"{entry['id']}-part{number}", 900, clip)
    context.close()


def capture_common(browser):
    """Navigation bar, footer and phone menu, shared by the public pages."""
    for number, (locator, _name, _zh, _desc, path, phone) in enumerate(COMMON, 1):
        context, page = open_page(browser, path, phone=phone)
        if locator == 'viewport':
            page.locator('.nav-hamburger').first.click()
            page.wait_for_timeout(1200)
            save(page, f'common-{number}', 450)
        else:
            scroll_through(page)
            element = page.locator(locator).first
            if locator.startswith('footer'):
                page.add_style_tag(content='nav,.nav-bar,[class*=chat],[class*=Chat]{visibility:hidden!important}')
                element.scroll_into_view_if_needed()
                page.wait_for_timeout(1200)
            image = Image.open(io.BytesIO(element.screenshot())).convert('RGB')
            if image.height < 150:  # the bar floats: take the full strip around it
                image = Image.open(io.BytesIO(page.screenshot(clip={'x': 0, 'y': 0, 'width': 1280, 'height': 84}))).convert('RGB')
            image.resize((1400, round(image.height * 1400 / image.width)), Image.LANCZOS).save(SHOTS / f'common-{number}.jpg', quality=78)
        context.close()


def save(page, name, width, clip=None):
    image = Image.open(io.BytesIO(page.screenshot(clip=clip) if clip else page.screenshot())).convert('RGB')
    image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    image.save(SHOTS / f'{name}.jpg', quality=78)


def capture_404_states(browser, entry):
    """What visitors see, and the demo behind the 8-ball."""
    for name, signed_in in (('404-public', False), ('404-game', True)):
        context, page = open_page(browser, entry['url'], signed_in=signed_in)
        if signed_in:
            page.locator('main h1 button').click(timeout=60000)
            page.wait_for_timeout(6000)
        save(page, name, 1100)
        context.close()


def main(only):
    SHOTS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        if not only or 'common' in only:
            capture_common(browser)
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
                    if name.endswith('404'):  # the 8-ball appears once the admin check returns
                        page.wait_for_selector('main h1 button', timeout=60000)
                        page.wait_for_timeout(2500)
                    if section['id'] == 'public':
                        scroll_through(page)
                    save(page, f'{name}-{kind}', 600 if phone else 1400)
                    context.close()
                if name == '404':
                    capture_404_states(browser, entry)
                if name in SECTIONS_BY_PAGE:
                    capture_sections(browser, entry)
                print(name, flush=True)
        browser.close()


if __name__ == '__main__':
    main(set(sys.argv[1:]))
