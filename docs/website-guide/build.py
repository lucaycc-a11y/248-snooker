"""Build SPACE8-Website-Guide.pdf from content.py, shots/ and the version records."""
import html, json, pathlib

from PIL import Image
from playwright.sync_api import sync_playwright

import content as C
import parts as P
import versions

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = HERE / 'SPACE8-Website-Guide.pdf'
STATUS = json.loads((HERE / 'version-status.json').read_text())
e = html.escape


def uri(path):
    return pathlib.Path(path).resolve().as_uri()


def badges(names):
    return ''.join(f'<span class="badge {n}">{n.upper()}</span>' for n in names)


def shot(name, kind):
    path = HERE / 'shots' / f'{name}-{kind}.jpg'
    if not path.exists():
        raise SystemExit(f'missing screenshot: {path.name} (run capture.py {name})')
    if kind == 'phone':
        frame = ROOT / 'public/images/pilot-guide/iphone-frame.webp'
        return f'<div class="iphone"><div class="screen"><img src="{uri(path)}"></div><img class="frame" src="{uri(frame)}"></div>'
    return f'<div class="desk"><img src="{uri(path)}"></div>'


def heading(number, title, zh, extra=''):
    return f'<h1><span class="num">{number}</span> {e(title)} {extra}</h1><div class="zh">{e(zh)}</div><div class="rule"></div>'


def sheet(body, anchor=''):
    return (f'<section class="sheet"{f" data-anchor={anchor!r}" if anchor else ""}>'
            f'<header><span>SPACE8 Website Guide v{C.GUIDE_VERSION}</span><span>Updated {C.UPDATED[0]}</span></header>'
            f'<main>{body}</main><footer><span>SPACE8 · Internal website guide</span><span class="pno"></span></footer></section>')


def email_sheet(number):
    bullets = ''.join(f'<li>{e(b)}</li>' for b in C.EMAIL_INTRO)
    zh, en = HERE / 'shots' / 'email-zh.jpg', HERE / 'shots' / 'email-en.jpg'
    return (f'<h2><span class="num">{number}</span> Booking confirmation e-mail</h2><div class="zh">預訂確認電郵 · demo data</div><ul>{bullets}</ul>'
            f'<div class="mail"><figure>{marked(zh, C.EMAIL_BOXES)}<figcaption>Chinese</figcaption></figure>'
            f'<figure><div class="marked"><img src="{uri(en)}"></div><figcaption>English</figcaption></figure>'
            f'<div>{part_list(names(C.EMAIL_BOXES))}</div></div>')


def part_list(rows, cls='plist'):
    """Numbered table of (name, 中文, description)."""
    items = ''.join(f'<tr><td><span class="dot">{i}</span></td><td><b>{e(n)}</b><br><span class="grey">{e(z)}</span></td><td>{e(d)}</td></tr>'
                    for i, (n, z, d) in enumerate(rows, 1))
    return f'<table class="{cls}">{items}</table>'


def marked(path, boxes, area=None):
    """Screenshot with numbered outlines; area crops to (x, y, w, h) in box units."""
    width, height = Image.open(path).size
    base = 390 if width <= 600 else 860
    ax, ay, aw, ah = area or (0, 0, base, base * height / width)
    marks = ''.join(f'<i class="box{" out" if x - ax > 14 and y - ay > 14 else ""}" style="left:{(x - ax) / aw:.3%};top:{(y - ay) / ah:.3%};width:{w / aw:.3%};height:{h / ah:.3%}"><span class="dot">{n}</span></i>'
                    for n, (x, y, w, h, *_) in enumerate(boxes, 1))
    img = f'<img src="{uri(path)}">'
    if area:
        img = f'<img src="{uri(path)}" style="width:{base / aw:.3%};margin-left:{-ax / aw:.3%};margin-top:{-ay / aw:.3%}">'
        return f'<div class="marked crop" style="aspect-ratio:{aw}/{ah}">{img}{marks}</div>'
    return f'<div class="marked">{img}{marks}</div>'


def names(boxes):
    return [tuple(b[4:7]) for b in boxes]


def part_sheets(number, p):
    """One thumbnail card per part of a long page, six to a sheet."""
    rows = P.SECTIONS_BY_PAGE[p['id']]
    sheets = []
    for start in range(0, len(rows), 6):
        cards = ''
        for i, (_loc, _off, name, zh, desc) in enumerate(rows[start:start + 6], start + 1):
            path = HERE / 'shots' / f'{p["id"]}-part{i}.jpg'
            cards += (f'<div class="pcard"><div class="thumb"><img src="{uri(path)}"></div>'
                      f'<h3><span class="dot">{i}</span> {e(name)} <span class="grey">{e(zh)}</span></h3><p>{e(desc)}</p></div>')
        sheets.append(sheet(f'<h2><span class="num">{number}</span> {e(p["title"])}: parts of this page</h2>'
                            f'<div class="zh">{e(p["zh"])} · 頁面分部名稱</div><div class="pgrid">{cards}</div>'))
    return sheets


def screen_sheet(number, p):
    """A single-screen page: one marked screenshot, then the part names."""
    boxes = P.BOXES[p['id']]
    bullets = ''.join(f'<li>{e(b)}</li>' for b in p['bullets'])
    phone = f'<figure class="ph">{shot(p["id"], "phone")}<figcaption>Phone</figcaption></figure>' if 'phone' in p['shots'] else ''
    return sheet(f'<h2><span class="num">{number}</span> {e(p["title"])} {badges(p["badges"])}</h2>'
                 f'<div class="zh">{e(p["zh"])} · <code>{e(p["url"])}</code></div><ul>{bullets}</ul>'
                 f'{marked(HERE / "shots" / (p["id"] + "-desk.jpg"), boxes)}'
                 f'<div class="shots"><div class="desks">{part_list(names(boxes))}</div>{phone}</div>', p['id'])


def states_404_sheet(number):
    figs = ''.join(f'<figure><div class="desk" style="width:150mm;margin:0 auto"><img src="{uri(HERE / "shots" / (n + ".jpg"))}"></div><figcaption>{c}</figcaption></figure>'
                   for n, c in (('404-public', 'What visitors see (not signed in as admin)'), ('404-game', 'After tapping the 8-ball: the Space Pilot demo (admins)')))
    return sheet(f'<h2><span class="num">{number}</span> Page not found: other views</h2><div class="zh">404 頁面的其他狀態</div><div style="margin-top:5mm">{figs}</div>')


def common_sheet(number):
    rows = [tuple(c[1:4]) for c in P.COMMON]
    shots = [uri(HERE / 'shots' / f'common-{i}.jpg') for i in range(1, len(rows) + 1)]
    return sheet(f'<h2><span class="num">{number}</span> Parts on every page</h2><div class="zh">每頁共用部件</div>'
                 f'<div class="marked" style="margin:4mm 0"><img src="{shots[0]}"></div>'
                 f'<div class="shots"><div class="desks"><div class="marked"><img src="{shots[1]}"></div>{part_list(rows)}</div>'
                 f'<div class="ph"><div class="marked"><img src="{shots[2]}"></div></div></div>')


def admin_layout_sheet(number):
    boxes = P.BOXES['a-layout']
    return sheet(f'<h2><span class="num">{number}</span> Admin layout</h2><div class="zh">管理後台版面（每一頁相同）</div>'
                 f'<p>Every admin page has the same frame. The pages that follow show only the area to the right of the menu.</p>'
                 f'{marked(HERE / "shots" / "a-home-desk.jpg", boxes)}{part_list(names(boxes), "plist two")}')


def glossary_sheets(number):
    sheets = []
    for i, (title, rows) in enumerate(C.GLOSSARY):
        body = heading(number, 'Glossary', '術語表') if i == 0 else ''
        items = ''.join(f'<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in rows)
        body += f'<h3>{e(title)}</h3><table class="gloss"><tr><th>Term</th><th>中文術語</th><th>Meaning</th></tr>{items}</table>'
        sheets.append(body)
    return [sheet(sheets[0], 'glossary'), sheet(''.join(sheets[1:]))]


def public_sheet(number, p):
    bullets = ''.join(f'<li>{e(b)}</li>' for b in p['bullets'])
    desks = ''.join(f'<figure>{shot(p["id"], k)}<figcaption>{"Desktop, top of page" if k == "desk" else "Desktop, further down"}</figcaption></figure>'
                    for k in p['shots'] if k != 'phone')
    phone = f'<figure class="ph">{shot(p["id"], "phone")}<figcaption>Phone</figcaption></figure>' if 'phone' in p['shots'] else ''
    return sheet(f'<h2><span class="num">{number}</span> {e(p["title"])} {badges(p["badges"])}</h2>'
                 f'<div class="zh">{e(p["zh"])} · <code>{e(p["url"])}</code></div><ul>{bullets}</ul>'
                 f'<div class="shots">{f"<div class=desks>{desks}</div>"}{phone}</div>', p['id'])


def member_card(number, p):
    bullets = ''.join(f'<li>{e(b)}</li>' for b in p['bullets'])
    boxes = P.BOXES[p['id']]
    frame = ROOT / 'public/images/pilot-guide/iphone-frame.webp'
    phone = (f'<div class="iphone"><div class="screen">{marked(HERE / "shots" / (p["id"] + "-phone.jpg"), boxes)}</div>'
             f'<img class="frame" src="{uri(frame)}"></div>')
    return (f'<div class="mrow">{phone}<div><h3><span class="num">{number}</span> {e(p["title"])} {badges(p["badges"])}</h3>'
            f'<div class="zh">{e(p["zh"])} · <code>{e(p["url"])}</code></div><ul>{bullets}</ul>{part_list(names(boxes))}</div></div>')


def admin_card(number, p):
    boxes = P.BOXES[p['id']]
    bullets = ' '.join(p['bullets'])
    return (f'<div class="arow"><h3><span class="num">{number}</span> {e(p["title"])} {badges(p["badges"])} '
            f'<span class="zh">{e(p["zh"])} · <code>{e(p["url"])}</code></span></h3><p>{e(bullets)}</p>'
            f'{marked(HERE / "shots" / (p["id"] + "-desk.jpg"), boxes, None if p["id"] == "a-404" else P.ADMIN_CONTENT)}{part_list(names(boxes), "plist two")}</div>')


def status_badge(v, latest):
    names = ['new'] if v in latest else []
    if v in STATUS['beta']:
        names.append('beta')
    return badges(names)


def version_block(r, latest):
    rows = ''
    for key, label in (('adds', 'Added'), ('changes', 'Changed'), ('removes', 'Removed')):
        if r[key]:
            rows += f'<div class="vrow"><b>{label}</b><ul>{"".join(f"<li>{e(i)}</li>" for i in r[key])}</ul></div>'
    d = r['date']
    return f'<div class="ver"><div class="vhead">v{r["version"]} {status_badge(r["version"], latest)}<span>{d[:4]}-{d[4:6]}-{d[6:]}</span></div>{rows}</div>'


def build_html():
    history = versions.load()
    known = {r['version']: r for r in history}
    if C.SITE_VERSION not in known:
        raise SystemExit(f'add the app_versions migration for {C.SITE_VERSION} first')
    latest = set(C.WHATS_NEW[:3])
    parts, toc = [], []

    cover = (f'<section class="sheet cover"><div class="glow"></div><img class="logo" src="{uri(ROOT / "public/logos/logo-white-horizontal.svg")}">'
             f'<div class="title">WEBSITE<br>GUIDE</div><div class="vline">v{C.GUIDE_VERSION} · {C.UPDATED[0]}</div><p>Every page of space8.com.hk: screenshots, the name of each part, and what changed.</p>'
             f'<p class="czh">SPACE8 網站指南</p><div class="pill">指南版本 v{C.GUIDE_VERSION} · 更新日期 {C.UPDATED[1]}</div>'
             f'<div class="cfoot">SPACE8 · INTERNAL · GUIDE V{C.GUIDE_VERSION} · WEBSITE V{C.SITE_VERSION}</div></section>')

    n = 1
    new_rows = ''.join(version_block(known[v], latest) for v in C.WHATS_NEW)
    note = ('<div class="note"><b>BADGES</b><br>' + badges(['new']) + ' changed in the latest release &nbsp; '
            + badges(['beta']) + ' not public yet: admins and testers only</div>')
    parts.append(sheet(heading(n, "What's New", '最新更新') + note + f'<div class="flow">{new_rows}</div>', 'new'))
    toc.append((n, "What's New", '最新更新', 'new', []))

    for section in C.SECTIONS:
        n += 1
        subs = []
        pages = section['pages']
        intro = heading(n, section['title'], section['zh']) + f'<p>{e(section["intro"])}</p>'
        listing = ''.join(f'<tr><td class="num">{n}.{i}</td><td>{e(p["title"])} {badges(p["badges"])}</td><td class="grey">{e(p["zh"])}</td><td><code>{e(p["url"])}</code></td></tr>'
                          for i, p in enumerate(pages, 1))
        extra = ''
        if section['id'] == 'public':
            extra = '<h3>On every page</h3>' + ''.join(f'<p><b>{e(t)}</b> {badges(b)} <span class="grey">{e(z)}</span><br>{e(d)}</p>' for t, z, d, b in C.EVERYWHERE)
        parts.append(sheet(intro + f'<table class="{section["id"]}"><tr><th></th><th>Page</th><th>中文</th><th>Address</th></tr>{listing}</table>' + extra, section['id']))
        if section['id'] == 'public':
            parts.append(common_sheet(f'{n}.0'))
            for i, p in enumerate(pages, 1):
                if p['id'] in P.BOXES:
                    parts.append(screen_sheet(f'{n}.{i}', p))
                    if p['id'] == '404':
                        parts.append(states_404_sheet(f'{n}.{i}'))
                else:
                    parts.append(public_sheet(f'{n}.{i}', p))
                    parts.extend(part_sheets(f'{n}.{i}', p))
                subs.append((f'{n}.{i}', p['title'], p['id'], p['badges']))
        else:
            card = member_card if section['id'] == 'member' else admin_card
            if section['id'] == 'admin':
                parts.append(admin_layout_sheet(f'{n}.0'))
            for start in range(0, len(pages), 2):
                cards = ''.join(card(f'{n}.{start + i + 1}', p) for i, p in enumerate(pages[start:start + 2]))
                parts.append(sheet(cards))
        toc.append((n, section['title'], section['zh'], section['id'], subs))

    n += 1
    tasks = ''.join(f'<div class="task"><h3>{e(t)} <span class="grey">{e(z)}</span></h3><ol>{"".join(f"<li>{e(s)}</li>" for s in steps)}</ol></div>'
                    for t, z, steps in C.TASKS)
    parts.append(sheet(heading(n, 'Admin Daily Tasks', '管理員日常工作') + tasks, 'tasks'))
    toc.append((n, 'Admin Daily Tasks', '管理員日常工作', 'tasks', []))

    n += 1
    parts.append(sheet(email_sheet(n), 'email'))
    toc.append((n, 'Booking Confirmation E-mail', '預訂確認電郵', 'email', []))

    n += 1
    parts.extend(glossary_sheets(n))
    toc.append((n, 'Glossary', '術語表', 'glossary', []))
    n += 1
    all_rows = ''.join(version_block(r, latest) for r in history)
    parts.append(sheet(heading(n, 'All Version Updates', '版本紀錄') +
                       f'<p>{len(history)} versions, newest first, from the version records in the code. Admin-only status checked {STATUS["checked"]}.</p>'
                       f'<div class="flow cols">{all_rows}</div>', 'history'))
    toc.append((n, 'All Version Updates', '版本紀錄', 'history', []))
    n += 1
    parts.append(sheet(heading(n, 'Conclusion', '總結') + ''.join(f'<p class="big">{e(t)}</p>' for t in C.CONCLUSION), 'end'))
    toc.append((n, 'Conclusion', '總結', 'end', []))

    items = ''
    for num, title, zh, anchor, subs in toc:
        items += f'<div class="t1"><span class="num">{num}</span><span>{e(title)} <i>{e(zh)}</i></span><span class="pg" data-for="{anchor}"></span></div>'
        items += ''.join(f'<div class="t2"><span class="num">{a}</span><span>{e(b)} {badges(d)}</span><span class="pg" data-for="{c}"></span></div>' for a, b, c, d in subs)
    contents = sheet('<h1>CONTENTS</h1><div class="zh">目錄</div><div class="rule"></div>' + items)

    return (f'<!doctype html><meta charset="utf-8"><title>SPACE8 Website Guide v{C.GUIDE_VERSION} · {C.UPDATED[0]}</title><style>{css()}</style>' + cover + contents + ''.join(parts))


def css():
    fonts = ''.join(f"@font-face{{font-family:'{fam}';font-weight:{w};src:url('{uri(ROOT / f)}')}}" for fam, w, f in (
        ('Good', 400, 'public/fonts/GOODTIME.TTF'),
        ('TC', 400, 'assets/fonts/NotoSansTC_400Regular.ttf'),
        ('TC', 700, 'assets/fonts/NotoSansTC_700Bold.ttf')))
    return fonts + (HERE / 'guide.css').read_text()


# Move overflowing version blocks onto continuation sheets, then number pages.
PAGINATE = """() => {
  for (let sheet of [...document.querySelectorAll('.sheet')]) {
    let flow = sheet.querySelector('.flow');
    while (flow) {
      const cols = flow.classList.contains('cols');
      const main = sheet.querySelector('main');
      flow.style.height = (main.getBoundingClientRect().bottom - flow.getBoundingClientRect().top) + 'px';
      const box = flow.getBoundingClientRect();
      const blocks = [...flow.children];
      const first = blocks.findIndex((b, i) => {
        if (i === 0) return false;
        return [...b.getClientRects()].some(r => r.bottom > box.bottom + 1 || r.right > box.right + 1);
      });
      if (first < 0) break;
      const next = sheet.cloneNode(false);
      next.removeAttribute('data-anchor');
      next.append(sheet.querySelector('header').cloneNode(true));
      const m = document.createElement('main');
      const f = document.createElement('div');
      f.className = cols ? 'flow cols' : 'flow';
      blocks.slice(first).forEach(b => f.append(b));
      m.append(f); next.append(m, sheet.querySelector('footer').cloneNode(true));
      sheet.after(next);
      sheet = next; flow = f;
    }
  }
  const sheets = [...document.querySelectorAll('.sheet')];
  sheets.forEach((s, i) => { const n = s.querySelector('.pno'); if (n) n.textContent = 'Page ' + (i + 1); });
  document.querySelectorAll('.pg').forEach(el => {
    el.textContent = sheets.findIndex(s => s.dataset.anchor === el.dataset.for) + 1;
  });
  return sheets.filter(s => { const m = s.querySelector('main'); return m && !m.querySelector('.flow') && m.scrollHeight > m.clientHeight + 2; })
    .map(s => sheets.indexOf(s) + 1);
}"""


def main():
    page_file = HERE / '.build.html'
    page_file.write_text(build_html(), encoding='utf-8')
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 794, 'height': 1123})
        page.goto(page_file.as_uri())
        page.emulate_media(media='print')
        page.evaluate('document.fonts.ready')
        page.wait_for_load_state('networkidle')
        overflow = page.evaluate(PAGINATE)
        page.pdf(path=str(OUT), prefer_css_page_size=True, print_background=True)
        browser.close()
    page_file.unlink()
    print(OUT, f'{OUT.stat().st_size / 1e6:.1f} MB', 'overflowing pages:', overflow or 'none')


if __name__ == '__main__':
    main()
