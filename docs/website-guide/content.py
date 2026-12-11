"""Everything written in the guide. Edit this file when the website changes.

badges: 'new'  = changed in the latest release (move it off older pages each time)
        'beta' = not public yet: admins / testers only
"""
GUIDE_VERSION = '1.0'
SITE_VERSION = '8.1.6'
UPDATED = ('11 December 2026', '2026年12月11日')
# Versions listed on the "What's new" page.
WHATS_NEW = ['8.1.6', '8.1.5', '8.1.4', '8.1.3', '8.1.2', '8.1.1']


def page(id, title, zh, url, bullets, shots=(), badges=(), **extra):
    return dict(id=id, title=title, zh=zh, url=url, bullets=bullets, shots=list(shots), badges=list(badges), **extra)


BOTH = ('desk', 'desk2', 'phone')

SECTIONS = [
    dict(id='public', title='Public Website', zh='公開網站', intro='The pages visitors see at space8.com.hk.', pages=[
        page('home', 'Home', '主頁', '/', [
            'Hero with the slogan, Book now and Learn more buttons.',
            'Swipe cards: tables, lighting, AI match assistant, self-service entry.',
            'How it works, pricing by time of day, membership, FAQ and how to get here.',
            'WhatsApp / chat button at the bottom right on every public page.'], BOTH),
        page('venue', 'Venue', '場地', '/venue', [
            'Photo gallery of the two private rooms (SPACE INFINITY and SPACE ETERNITY).',
            'Why SPACE8, transparent pricing, services and house notes.',
            'Bad weather arrangements, directions and map.'], BOTH),
        page('about', 'About', '關於', '/about', [
            'Photo ring around the "private space" slogan with Book and Venue buttons.',
            'Scrolling story of the Chinese eight-ball space and contact details.',
            'Slogan now has a white outline so it stays readable over photos.'], BOTH, ['new']),
        page('book', 'Booking', '預約', '/book', [
            'Step 1 of 4: pick a date, then one or more start times for either room.',
            'Free, selected and booked slots are marked; longer bookings get a discount.',
            'Then sign in, pay and receive the confirmation.'], BOTH),
        page('membership', 'Membership', '會員', '/membership', [
            'One membership with a QR code for the whole venue.',
            'Points: HK$1 earns 1 point, 100 points = HK$10, 100-point welcome bonus.',
            'Safety and support, and a join button.'], BOTH),
        page('spacepilot', 'Space Pilot', 'Space Pilot 介紹', '/spacepilot', [
            'The iPad beside each table: live scoring and match records.',
            'Entry button to your own Space Pilot records; links to the user guide.',
            'The scoreboard demo was removed from here; it now lives on the 404 page.'], BOTH, ['new', 'beta']),
        page('blog', 'Blog', '博客・桌球指南', '/blog', [
            '36 billiards guides in Traditional Chinese, Simplified Chinese and English.',
            'Space Pilot guide feature block at the top.',
            'Visible to admins only for now.'], BOTH, ['new', 'beta'], signed_in=True),
        page('pilot-guide', 'Space Pilot User Guide', 'Space Pilot 使用指南', '/blog/space-pilot-guide', [
            'Check-in, adding friends, scoring, results, focus mode and linked rooms.',
            'Real website screens shown inside an iPhone frame.',
            'Admin preview while the blog is not public.'], BOTH, ['new', 'beta'], signed_in=True),
        page('faq', 'FAQ', '常見問題', '/faq', [
            'Booking, entry, smoking, refunds, opening hours, pricing and points.',
            '/help-center leads to the same page.'], BOTH),
        page('login', 'Sign in', '登入', '/login', [
            'Continue with Apple, Google, or e-mail / phone number.',
            'Accounts without a password are asked to set one. That page and the change-phone page showed an error before; both are fixed.'],
             ('desk', 'phone'), ['new']),
        page('legal', 'Legal', '法律文件', '/legal', [
            'Search box and tabs: venue rules, refunds, delivery, privacy, cookies, Space Pilot, site terms, accessibility.',
            '/terms and /privacy open the matching tab.'], BOTH),
        page('404', 'Page not found', '404 頁面', '/404-test', [
            '404 with Book now and Back home buttons.',
            'Hidden Easter egg with the scoreboard demo (the only place the demo remains).'], ('desk', 'phone'), ['new']),
        page('value', 'Value (visual page)', '視覺展示頁', '/value', [
            'Full-screen photo transition driven by scrolling. Not in the main menu.'], ('desk',)),
    ]),
    dict(id='member', title='Member Area', zh='會員專區', intro='Signed-in members, phone view. All names and numbers shown are demo data.', pages=[
        page('m-home', 'Member home', '會員主頁', '/member', [
            'Membership card with QR code, Help, Space Pilot, Space Pts, Inbox.',
            'Space Pilot guide shortcut and booking history.'], ('phone',), ['new']),
        page('m-history', 'Past bookings', '過去的預訂', '/member/bookings/history', ['Past bookings, with a Book now button when empty.'], ('phone',)),
        page('m-points', 'Space Pts', '積分', '/member/points', [
            'Lifetime points, progress to the next HK$10 and activity list.',
            'Fixed: Chinese dates had month and day swapped.'], ('phone',), ['new']),
        page('m-wallet', 'Space Wallet', '錢包', '/member/wallet', ['Balance usable at checkout, with usage, top-up and offer tabs.'], ('phone',)),
        page('m-inbox', 'Inbox', '收件匣', '/member/inbox', ['Notices: all, wallet, offers and system.'], ('phone',)),
        page('m-pilot', 'My Space Pilot', '我的戰績', '/member/pilot', [
            'Totals, win rate, streak, top opponent and AI match analysis.',
            'Tabs: overview, matches, highlights and photos.'], ('phone',), ['new', 'beta']),
        page('m-settings', 'Settings', '設定', '/member/settings', [
            'Profile, reminder switches and sign out.',
            'Language buttons (admins only for now).'], ('phone',), ['new']),
        page('m-help', 'Help', '協助', '/member/help', ['Entry QR shortcut, refund questions, WhatsApp and e-mail.'], ('phone',)),
        page('m-safety', 'Safety', '安全守則', '/member/safety', ['Venue rules: self-service, 8 people per room, under-12s, no smoking, no pets.'], ('phone',)),
        page('m-manage', 'Manage account', '管理帳戶', '/member/manage', ['Overview, personal info, security, privacy and data.'], ('phone',)),
    ]),
    dict(id='admin', title='Admin Dashboard', zh='管理後台', intro='Staff only. Screens use an empty demo account, so figures show zero.', pages=[
        page(i, t, zh, u, [text], ('desk',), badges) for i, t, zh, u, text, badges in [
            ('a-home', 'Home', '首頁', '/admin', 'Today at a glance: income, bookings, who is playing, what needs action and the room timeline.', ()),
            ('a-today', 'Today', '今日', '/admin/today', "Today's bookings and room status; add a booking by hand.", ()),
            ('a-calendar', 'Calendar', '日曆', '/admin/calendar', 'Bookings by date.', ()),
            ('a-bookings', 'Bookings', '預約列表', '/admin/bookings', 'Search, filter and add bookings.', ()),
            ('a-maintenance', 'Block a table', '封枱', '/admin/maintenance', 'Pause a room or time slot, or schedule maintenance.', ()),
            ('a-members', 'Members', '會員列表', '/admin/members', 'Search and manage members; ask AI about member figures.', ()),
            ('a-follow-ups', 'Follow-ups', '跟進名單', '/admin/follow-ups', 'Members to contact, such as unfinished payments.', ()),
            ('a-cases', 'Violation cases', '違規個案', '/admin/cases', 'Smoking, damage or overtime: notice, payment and blacklist.', ()),
            ('a-notifications', 'Notice templates', '通知範本', '/admin/notifications', 'Message and e-mail templates.', ()),
            ('a-cs', 'Support tickets', '工單流程', '/admin/cs', 'Intake, check, diagnose, reply and close.', ()),
            ('a-cs-spark', 'Ask Spark (support)', 'Spark 問答', '/admin/cs/spark', 'Read-only questions about logs, database and payments.', ()),
            ('a-cs-templates', 'Reply templates', '回覆範本', '/admin/cs/templates', 'Reusable support replies.', ()),
            ('a-revenue', 'Revenue', '收入報表', '/admin/revenue', 'Income, sales, daily and monthly reports with Excel export.', ()),
            ('a-payment-log', 'Payments', '付款', '/admin/payment-log', 'Payment monitoring, reconciliation and order lookup.', ()),
            ('a-space8', 'Company expenses', 'SPACE8 費用', '/admin/space8', 'Development costs and claims. Super admin only.', ()),
            ('a-spark', 'Spark assistant', 'Spark 助手', '/admin/spark', 'Chat to look up data; every change needs confirmation.', ()),
            ('a-spark-log', 'Spark log', 'Spark 操作紀錄', '/admin/spark/log', 'All changes proposed by Spark and their results.', ()),
            ('a-settings', 'Prices and rules', '價格與規則', '/admin/settings', 'Prices, time bands, tiers and venue rules.', ()),
            ('a-promos', 'Promo codes', '優惠碼', '/admin/promos', 'Codes, coupons and campaigns.', ()),
            ('a-email', 'E-mail', '電郵發送', '/admin/email', 'Write, preview and send e-mail to members.', ()),
            ('a-blog', 'Blog manager', '網誌', '/admin/blog', 'Drafts, scheduling and publishing.', ()),
            ('a-ai-settings', 'AI settings', 'AI 設定', '/admin/ai-settings', 'Greeting, prompts and tone of the customer chat.', ()),
            ('a-site-gate', 'Site maintenance', '全站維修', '/admin/site-gate', 'Maintenance mode, access and allow list. Super admin only.', ()),
            ('a-activity', 'Logs', '記錄', '/admin/activity', 'Site activity, errors, audit trail and bug reports.', ()),
            ('a-team', 'Admins', '管理員', '/admin/team', 'Invite admins, roles and test mode.', ()),
            ('a-payment-system', 'Payment system', '支付系統', '/admin/payment-system', 'Switch and test payment providers.', ('beta',)),
            ('a-pilot', 'Space Pilot patrol', 'Space Pilot 巡場', '/admin/pilot', 'Live scores of both rooms, end a match, alerts.', ('beta',)),
            ('a-versions', 'Version history', '版本記錄', '/admin/versions', 'Every version; release a test version to everyone.', ()),
            ('a-qr-generator', 'QR generator', 'QR 產生器', '/admin/qr-generator', 'Create a QR code for a booking or member.', ()),
            ('a-lockers', 'Lockers', '儲物櫃', '/admin/lockers', 'Add lockers and see which are free or in use.', ()),
            ('a-door-lock', 'Door lock', '門鎖', '/admin/door-lock', 'Device status, open doors and backup codes.', ()),
            ('a-wallet-beta', 'Apple Wallet test', 'Apple Wallet 測試', '/admin/wallet-beta', 'Choose which members can add the pass.', ('beta',)),
            ('a-hidden-users', 'Hidden accounts', '隱藏帳戶', '/admin/hidden-users', 'Accounts left out of statistics.', ()),
            ('a-christmas', 'Christmas preview', '聖誕預覽', '/admin/christmas', 'Pick admins who can see the Christmas theme.', ('beta',)),
        ]
    ]),
]

# Smaller things that apply across the site.
EVERYWHERE = [
    ('Language switcher', '語言切換', 'Top bar on desktop and iPad, top right of the phone menu, and a full list at the bottom. Admins only for now.', ['new', 'beta']),
    ('Phone menu', '手機選單', 'The first menu item is no longer hidden under the top buttons, and the list scrolls on small phones.', ['new']),
]

CONCLUSION = [
    'The public site covers discover, book, pay and enter without staff: Home, Venue, Booking and Membership carry that journey.',
    'Space Pilot, the blog, its user guide and language switching are still marked BETA. Opening them to everyone is the next decision.',
    'The admin dashboard now handles bookings, members, support, money and system settings in one place.',
    'This guide is updated with every release: new items get a NEW badge and the version history grows at the back.',
]
