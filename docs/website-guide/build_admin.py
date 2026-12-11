"""Build SPACE8-Admin-Guide.pdf: daily tasks, every admin page and the booking e-mail.
Uses the same content, screenshots and styles as the website guide (build.py)."""
from playwright.sync_api import sync_playwright

import build as B
import content as C

OUT = B.HERE / 'SPACE8-Admin-Guide.pdf'
V = C.ADMIN_GUIDE_VERSION
e = B.e


def sheet(body, anchor=''):
    return (B.sheet(body, anchor)
            .replace(f'SPACE8 Website Guide v{C.GUIDE_VERSION}', f'SPACE8 Admin Guide v{V}')
            .replace('Internal website guide', 'Internal admin guide'))


def build_html():
    admin = next(s for s in C.SECTIONS if s['id'] == 'admin')
    pages = admin['pages']
    cover = (f'<section class="sheet cover"><div class="glow"></div><img class="logo" src="{B.uri(B.ROOT / "public/logos/logo-white-horizontal.svg")}">'
             f'<div class="title">ADMIN<br>GUIDE</div><div class="vline">v{V} · {C.UPDATED[0]}</div><p>For staff: daily tasks, every admin page and the booking e-mail.</p>'
             f'<p class="czh">SPACE8 管理員指南</p><div class="pill">指南版本 v{V} · 更新日期 {C.UPDATED[1]}</div>'
             f'<div class="cfoot">SPACE8 · INTERNAL · ADMIN GUIDE V{V} · WEBSITE V{C.SITE_VERSION}</div></section>')

    tasks = ''.join(f'<div class="task"><h3>{e(t)} <span class="grey">{e(z)}</span></h3><ol>{"".join(f"<li>{e(s)}</li>" for s in steps)}</ol></div>'
                    for t, z, steps in C.TASKS)
    parts = [sheet(B.heading(1, 'Daily Tasks', '日常工作') + tasks, 'tasks')]

    listing = ''.join(f'<tr><td class="num">2.{i}</td><td>{e(p["title"])} {B.badges(p["badges"])}</td><td class="grey">{e(p["zh"])}</td><td><code>{e(p["url"])}</code></td></tr>'
                      for i, p in enumerate(pages, 1))
    parts.append(sheet(B.heading(2, admin['title'], admin['zh']) + f'<p>{e(admin["intro"])}</p>'
                       f'<table class="admin"><tr><th></th><th>Page</th><th>中文</th><th>Address</th></tr>{listing}</table>', 'admin'))
    parts.append(B.admin_layout_sheet('2.0').replace(f'SPACE8 Website Guide v{C.GUIDE_VERSION}', f'SPACE8 Admin Guide v{V}')
                 .replace('Internal website guide', 'Internal admin guide'))
    for start in range(0, len(pages), 2):
        parts.append(sheet(''.join(B.admin_card(f'2.{start + i + 1}', p) for i, p in enumerate(pages[start:start + 2]))))
    parts.append(sheet(B.email_sheet(3), 'email'))

    items = ''.join(f'<div class="t1"><span class="num">{n}</span><span>{e(t)} <i>{e(z)}</i></span><span class="pg" data-for="{a}"></span></div>'
                    for n, t, z, a in ((1, 'Daily Tasks', '日常工作', 'tasks'), (2, 'Admin Dashboard', '管理後台', 'admin'),
                                       (3, 'Booking Confirmation E-mail', '預訂確認電郵', 'email')))
    contents = sheet('<h1>CONTENTS</h1><div class="zh">目錄</div><div class="rule"></div>' + items)
    return f'<!doctype html><meta charset="utf-8"><title>SPACE8 Admin Guide v{V} · {C.UPDATED[0]}</title><style>{B.css()}.task h3{{margin:4mm 0 1mm}}.task ol{{margin:0 0 0 5mm}}</style>' + cover + contents + ''.join(parts)


def main():
    page_file = B.HERE / '.build-admin.html'
    page_file.write_text(build_html(), encoding='utf-8')
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 794, 'height': 1123})
        page.goto(page_file.as_uri())
        page.emulate_media(media='print')
        page.evaluate('document.fonts.ready')
        page.wait_for_load_state('networkidle')
        overflow = page.evaluate(B.PAGINATE)
        page.pdf(path=str(OUT), prefer_css_page_size=True, print_background=True)
        browser.close()
    page_file.unlink()
    print(OUT, f'{OUT.stat().st_size / 1e6:.1f} MB', 'overflowing pages:', overflow or 'none')


if __name__ == '__main__':
    main()
