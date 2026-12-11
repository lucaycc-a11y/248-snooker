"""Renders the static layers of MemberCardPremier (at rest) for the booking e-mail.
Name, member ID and QR are drawn at send time (lib/resend/member-card-image.tsx).
Run after changing the card design: python3 scripts/email-card-art.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H = 1000, round(1000 * 53.98 / 85.6)
logo = (ROOT / 'public/logos/logo-white-horizontal.svg').as_uri()
card = {loc: json.loads((ROOT / f'messages/{loc}.json').read_text()) for loc in ('zh-HK', 'zh-CN', 'en')}

def find(d, key):
    if isinstance(d, dict):
        if key in d: return d[key]
        for v in d.values():
            r = find(v, key)
            if r: return r

def html(loc):
    t = find(card[loc], 'card_premier'); en = loc == 'en'
    cq = lambda v: f'{v * W / 100}px'
    premier = '' if en else f'<div style="margin-top:{cq(1.6)};font-size:{cq(2.9)};letter-spacing:.16em;color:rgba(235,228,255,.72)">Premier</div>'
    return f'''<!doctype html><meta charset="utf-8"><body style="margin:0;background:transparent;font-family:'Noto Sans CJK {'SC' if loc == 'zh-CN' else 'HK'}',sans-serif">
<div style="position:relative;width:{W}px;height:{H}px">
 <div style="position:absolute;inset:0;border-radius:{cq(5.6)};overflow:hidden;background:#12051a;isolation:isolate">
  <div style="position:absolute;inset:-8%;background:radial-gradient(75% 85% at 100% 0%,#2f6e3b 0%,rgba(33,78,42,.78) 28%,transparent 72%),radial-gradient(85% 90% at 0% 100%,#5d1393 0%,rgba(73,12,111,.82) 30%,transparent 74%),radial-gradient(80% 85% at 100% 100%,#1d1b92 0%,rgba(22,18,99,.88) 30%,transparent 75%),linear-gradient(135deg,#12051a 0%,#160b27 40%,#1b1338 100%)"></div>
  <svg viewBox="0 0 100 63" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><g fill="none" stroke="rgba(255,255,255,.075)" stroke-width=".35"><circle cx="90" cy="6" r="22"/><circle cx="90" cy="6" r="34"/><circle cx="90" cy="6" r="46"/></g></svg>
  <div style="position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.17) 0%,rgba(255,255,255,.04) 28%,transparent 46%),linear-gradient(0deg,rgba(6,2,14,.34),transparent 48%)"></div>
  <div style="position:absolute;inset:0;mix-blend-mode:color-dodge;opacity:.5;background:linear-gradient(105deg,transparent 28%,rgba(94,234,170,.38) 41%,rgba(120,140,255,.4) 50%,rgba(222,120,255,.38) 59%,transparent 72%);background-size:260% 100%;background-position:50% 0"></div>
  <div style="position:absolute;inset:0;border-radius:inherit;padding:2.5px;background:conic-gradient(from 200deg at 50% 50%,rgba(255,255,255,.75),rgba(255,255,255,.06) 22%,rgba(190,170,255,.42) 48%,rgba(255,255,255,.06) 74%,rgba(255,255,255,.75));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor"></div>
 </div>
 <img src="{logo}" style="position:absolute;left:{cq(6.4)};top:{cq(6.4)};height:{cq(3.9)};opacity:.95">
 <div style="position:absolute;left:{cq(6.4)};bottom:{cq(6.4)};width:{cq(53)}">
  <div id="name" style="height:{cq(8)};margin-bottom:{cq(1.2)}"></div>
  <div style="font-size:{cq(6.9 if en else 10.2)};line-height:{1.22 if en else 1.08};font-weight:{400 if en else 700};letter-spacing:{'.02em' if en else '.08em'};white-space:{'normal' if en else 'nowrap'};background:linear-gradient(180deg,#fff 18%,#d9d3ee 62%,#b9b0d8 100%);-webkit-background-clip:text;color:transparent">{t['title']}</div>
  {premier}
  <div style="margin-top:{cq(4.6)};font-size:{cq(2.6)};color:rgba(235,228,255,.62);letter-spacing:.06em">{t['member_id_label']}</div>
  <div id="code" style="margin-top:{cq(.5)};height:{cq(3.1 * 1.25)}"></div>
 </div>
 <div style="position:absolute;right:{cq(6.4)};bottom:{cq(6.4)};width:{cq(30)};height:{cq(30)};border-radius:{cq(3.6)};background:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.55),0 {cq(1.6)} {cq(4)} rgba(8,2,28,.5)"></div>
</div>'''

layout = {}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': W, 'height': H})
    tmp = ROOT / 'assets/email/_card.html'
    for loc in card:
        tmp.write_text(html(loc)); pg.goto(tmp.as_uri()); pg.wait_for_load_state('networkidle')
        layout[loc] = {k: round(pg.eval_on_selector(f'#{k}', 'e => e.getBoundingClientRect().top')) for k in ('name', 'code')}
        pg.screenshot(path=str(ROOT / f'assets/email/member-card-{loc}.png'), omit_background=True)
    tmp.unlink(); b.close()
(ROOT / 'assets/email/member-card-layout.json').write_text(json.dumps(layout, indent=2) + '\n')
print(W, H, layout)
