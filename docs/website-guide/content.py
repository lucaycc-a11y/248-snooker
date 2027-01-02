"""Everything written in the guide. Edit this file when the website changes.

badges: 'new'  = changed in the latest release (move it off older pages each time)
        'beta' = not public yet: admins / testers only
"""
GUIDE_VERSION = '3.16'
SITE_VERSION = '8.1.45'
UPDATED = ('2 January 2027', '2027年1月2日')
# Versions listed on the "What's new" page.
WHATS_NEW = ['8.1.45','8.1.44','8.1.43','8.1.42','8.1.41','8.1.40','8.1.39','8.1.38','8.1.37','8.1.36','8.1.35','8.1.34','8.1.33','8.1.32','8.1.31','8.1.30','8.1.29','8.1.28','8.1.27','8.1.26','8.1.25','8.1.23','8.1.22','8.1.21','8.1.20','8.1.19','8.1.18','8.1.17','8.1.16','8.1.15', '8.1.14', '8.1.13', '8.1.12', '8.1.11', '8.1.10']


def page(id, title, zh, url, bullets, shots=(), badges=(), **extra):
    return dict(id=id, title=title, zh=zh, url=url, bullets=bullets, shots=list(shots), badges=list(badges), **extra)


BOTH = ('desk', 'phone')

SECTIONS = [
    dict(id='public', title='Public Website', zh='公開網站', intro='The pages visitors see at space8.com.hk.', pages=[
        page('home', 'Home', '主頁', '/', [
            'Private Chinese 8-ball rooms in San Po Kong, with Book now and Learn more buttons.',
            'Swipe cards: tables, lighting, AI match assistant, self-service entry.',
            'How it works, pricing by time of day, membership, FAQ and how to get here.',
            'WhatsApp / chat button at the bottom right on every public page.',
            'On phones and tablets the scroll effects are still pictures; the map no longer traps swipes.',
            'The Space Pilot section links to the product page and supports reduced motion.',
            'Language buttons are open to all visitors; the home page opens in the device language.',
            'The copyright year in the footer follows Hong Kong time.'], BOTH, ['new']),
        page('venue', 'Venue', '場地', '/venue', [
            'Photo gallery of the two private rooms (SPACE INFINITY and SPACE ETERNITY).',
            'Why SPACE8, transparent pricing, services and house notes.',
            'Bad weather arrangements, directions and map.',
            'Top of the page: the photo orbit now plays once as an entrance, instead of a pinned scroll scene.'], BOTH, []),
        page('about', 'About', '關於', '/about', [
            'Photo ring around the "private space" slogan with Book and Venue buttons.',
            'Scrolling story of the Chinese eight-ball space and contact details.',
            'Slogan now has a white outline so it stays readable over photos.',
            'Phones and tablets show the original photo ring and wheel again.'], BOTH, []),
        page('book', 'Booking', '預約', '/book', [
            'Step 1 of 4: pick a date, then one or more start times for either room.',
            'Free, selected and booked slots are marked; longer bookings get a discount.',
            'Sign in and pay; the confirmation shows your member card and the address. Admin test modes.'], BOTH, []),
        page('membership', 'Membership', '會員', '/membership', [
            'One membership with a QR code for the whole venue.',
            'Points: HK$1 earns 1 point, 100 points = HK$10, 100-point welcome bonus.',
            'Safety and support, and a join button.'], BOTH),
        page('spacepilot', 'Space Pilot', 'Space Pilot 介紹', '/spacepilot', [
            'The iPad beside each table: live scoring and match records.',
            'Entry button to your own Space Pilot records; links to the user guide.',
            'The scoreboard demo was removed from here; it now lives on the 404 page.',
            'The iPad appears first. Scroll to see each of the four captions, then scroll back to the top to hide them.'], BOTH, []),
        page('blog', 'Blog', '博客・桌球指南', '/blog', [
            '36 billiards guides in Traditional Chinese, Simplified Chinese and English.',
            'Space Pilot guide feature block at the top.',
            'Search for “8 pool” or “8ball” to find beginner lessons, rules and table comparisons.'], BOTH, []),
        page('pilot-guide', 'Space Pilot User Guide', 'Space Pilot 使用指南', '/blog/space-pilot-guide', [
            'Check-in, adding friends, scoring, results, focus mode and linked rooms.',
            'Real website screens shown inside an iPhone frame.',
            'Open the guide from the blog or the member area.'], BOTH, []),
        page('faq', 'FAQ', '常見問題', '/faq', [
            'Chinese 8-ball rules, solo practice, scoring, room rates, booking and entry.',
            'Answers link to the hourly rates and guides in the selected language.'], BOTH, []),
        page('login', 'Sign in', '登入', '/login', [
            'Use Apple, Google, email or phone. Accept a suggested code or paste all six digits to sign in.',
            'Use Back to edit your contact. Wait 30 seconds between sends, or three minutes after ten sends or ten mistakes. Provider limits may apply.'],
             ('desk', 'phone'), []),
        page('legal', 'Legal', '法律文件', '/legal', [
            'Search box and tabs: venue rules, refunds, delivery, privacy, cookies, Space Pilot, site terms, accessibility.',
            '/terms and /privacy open the matching tab.'], BOTH),
        page('404', 'Page not found', '404 頁面', '/any-wrong-address', [
            'Shown for any address that does not exist, with Book now and Back home buttons.',
            'Unknown single and multi-part paths return HTTP 404 and show an 8-ball in place of the 0.',
            'Tap the 8-ball to open the hidden Space Pilot scoreboard demo.'], ('desk', 'phone'), []),
    ]),
    dict(id='member', title='Member Area', zh='會員專區', intro='Signed-in members, phone view. All names and numbers shown are demo data.', pages=[
        page('m-home', 'Member home', '會員主頁', '/member', [
            'Admins also see Add to Apple Wallet (beta) under the card, here and after booking. All members can open Space Pilot from the account menu.',
            'Membership card with QR code, Help, Space Pilot, Space Pts, Inbox.',
            'Space Pilot guide shortcut and booking history.',
            'On phones the address is one line above the shortcuts; tap it for the map.'], ('phone',), []),
        page('m-history', 'Past bookings', '過去的預訂', '/member/bookings/history', ['Past bookings, with a Book now button when empty.'], ('phone',)),
        page('m-points', 'Space Pts', '積分', '/member/points', [
            'Lifetime points, progress to the next HK$10 and activity list.',
            'Fixed: Chinese dates had month and day swapped.'], ('phone',), []),
        page('m-wallet', 'Space Wallet', '錢包', '/member/wallet', ['Balance usable at checkout, with usage, top-up and offer tabs.'], ('phone',)),
        page('m-inbox', 'Inbox', '收件匣', '/member/inbox', ['Notices: all, wallet, offers and system.'], ('phone',)),
        page('m-pilot', 'My Space Pilot', '我的戰績', '/member/pilot', [
            'Totals, win rate, streak, top opponent and AI match analysis.',
            'Tabs: overview, matches and photos. Matches has quick buttons for multi-player and two-player records.',
            'Change or delete your portrait; tap a photo to share or download; results show win, loss or draw.',
            'Filter by day or opponent. Open a match to see linked photos. Your portrait also appears on the iPad.'], ('phone',), []),
        page('m-settings', 'Settings', '設定', '/member/settings', [
            'Profile, reminder switches and sign out.',
            'Language buttons for everyone.'], ('phone',), []),
        page('m-help', 'Help', '協助', '/member/help', ['Entry QR shortcut, refund questions, WhatsApp and e-mail.'], ('phone',)),
        page('m-safety', 'Safety', '安全守則', '/member/safety', ['Venue rules: self-service, 8 people per room, under-12s, no smoking, no pets.'], ('phone',)),
        page('m-manage', 'Manage account', '管理帳戶', '/member/manage', ['Overview, personal info, security, privacy and data.'], ('phone',)),
    ]),
    dict(id='admin', title='Admin Dashboard', zh='管理後台', intro='Staff only. Screens use an empty demo account, so figures show zero.', pages=[
        page(i, t, zh, u, [text], ('desk',), badges) for i, t, zh, u, text, badges in [
            ('a-home', 'Home', '首頁', '/admin', 'Use the top search for pages, bookings and members. Review bookings, income and the room timeline.', ('beta',)),
            ('a-today', 'Today', '今日', '/admin/today', "Today's bookings and room status; add a booking by hand.", ()),
            ('a-calendar', 'Calendar', '日曆', '/admin/calendar', 'Bookings by date.', ()),
            ('a-bookings', 'Bookings', '預約列表', '/admin/bookings', 'In 更改／取消預約, select a booking and 選擇新時段. Green keeps the price. For amber, refund to Credit and rebook. Test rows are read-only. In 新增預約, find and verify the member by name, phone, email or code.', ('beta',)),
            ('a-maintenance', 'Block a table', '封枱', '/admin/maintenance', 'Pause a room or time slot, or schedule maintenance.', ()),
            ('a-members', 'Members', '會員列表', '/admin/members', 'Search and manage members; ask AI about member figures.', ()),
            ('a-follow-ups', 'Follow-ups', '跟進名單', '/admin/follow-ups', 'Members to contact, such as unfinished payments.', ()),
            ('a-cases', 'Violation cases', '違規個案', '/admin/cases', 'Smoking, damage or overtime: notice, payment and blacklist.', ()),
            ('a-notifications', 'Notice templates', '通知範本', '/admin/notifications', 'Message and e-mail templates.', ()),
            ('a-cs', 'Support tickets', '工單流程', '/admin/cs', 'Choose 身份核對 or 付款連結 directly from an open ticket. Verify by email before creating a new booking payment link. Do not use this link for a Credit top-up.', ('beta',)),
            ('a-cs-spark', 'Ask Spark (support)', 'Spark 問答', '/admin/cs/spark', 'Read-only questions about logs, database and payments.', ()),
            ('a-cs-templates', 'Reply templates', '回覆範本', '/admin/cs/templates', 'Reusable support replies.', ()),
            ('a-revenue', 'Revenue', '收入報表', '/admin/revenue', 'Income, sales, daily and monthly reports with Excel export.', ()),
            ('a-payment-log', 'Payments', '付款', '/admin/payment-log', 'Payment monitoring, reconciliation and order lookup.', ()),
            ('a-space8', 'Company expenses', 'SPACE8 費用', '/admin/space8', 'Development costs and claims. Super admin only.', ()),
            ('a-spark', 'Spark assistant', 'Spark 助手', '/admin/spark', 'Chat to look up data; every change needs confirmation.', ()),
            ('a-spark-log', 'Spark log', 'Spark 操作紀錄', '/admin/spark/log', 'All changes proposed by Spark and their results.', ()),
            ('a-settings', 'Prices and rules', '價格與規則', '/admin/settings', 'Prices, time bands, tiers and venue rules.', ()),
            ('a-promos', 'Promo codes', '優惠碼', '/admin/promos', 'Codes, coupons and campaigns.', ()),
            ('a-email', 'E-mail', '電郵發送', '/admin/email', 'Write, preview and send e-mail to members. The standard footer uses the Hong Kong year.', ('new',)),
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
            ('a-wallet-beta', 'Apple Wallet test', 'Apple Wallet 測試', '/admin/wallet-beta', 'Choose which members can add the pass. Not working yet: its database table is missing.', ('beta',)),
            ('a-hidden-users', 'Hidden accounts', '隱藏帳戶', '/admin/hidden-users', 'Accounts left out of statistics.', ()),
            ('a-christmas', 'Christmas preview', '聖誕預覽', '/admin/christmas', 'Pick admins who can see the Christmas theme.', ('beta',)),
        ]
    ]),
]

# Smaller things that apply across the site.
EVERYWHERE = [
    ('Language switcher', '語言切換', 'Top bar on desktop and iPad, top right of the phone menu, and a full list at the bottom. Admins only for now.', ['beta']),
    ('Phone menu', '手機選單', 'The first menu item is no longer hidden under the top buttons, and the list scrolls on small phones.', []),
]

CONCLUSION = [
    'The public site covers discover, book, pay and enter without staff: Home, Venue, Booking and Membership carry that journey.',
    'Visitors can read the blog and Space Pilot guide or try the scoreboard on the 404 page. Personal results and photos require sign-in.',
    'The admin dashboard now handles bookings, members, support, money and system settings in one place.',
    'This guide is updated with every release: new items get a NEW badge and the version history grows at the back.',
]

# 術語表: (heading, [(English, 中文, meaning)])
GLOSSARY = [
    ('Screen parts 版面部件', [
        ('Navigation bar', '導覽列', 'The menu strip at the top of a page.'),
        ('Footer', '頁尾', 'The block at the bottom: contacts, map and legal links.'),
        ('Hero', '主視覺區', 'The first large picture and headline.'),
        ('Section', '區塊', 'One horizontal band of a page with its own topic.'),
        ('Card', '卡片', 'A boxed group of related information.'),
        ('Banner', '橫幅', 'A wide strip that announces or links to something.'),
        ('CTA button', '行動呼籲按鈕', 'The main button we want people to press, such as Book now.'),
        ('Floating button', '懸浮按鈕', 'A button that stays on screen, such as chat.'),
        ('Carousel', '輪播', 'Cards that slide sideways.'),
        ('Tabs', '分頁標籤', 'Buttons that switch the content below.'),
        ('Segmented control', '分段切換', 'Joined buttons where one is selected.'),
        ('Accordion', '摺疊清單', 'Rows that open to show more.'),
        ('Hamburger menu', '漢堡選單', 'The three-line phone menu button.'),
        ('Sidebar', '側邊欄', 'The admin menu on the left.'),
        ('Top bar', '頂部工具列', 'Search and account tools above a page.'),
        ('Stepper', '步驟列', 'Shows which step of a process you are on.'),
    ]),
    ('Controls and states 操作及狀態', [
        ('Date picker', '日期選擇器', 'A calendar for choosing a date.'),
        ('Dropdown', '下拉選單', 'A list that opens from a field.'),
        ('Toggle', '開關', 'On or off switch.'),
        ('Filter chips', '篩選標籤', 'Small buttons that narrow a list.'),
        ('Search box', '搜尋欄', 'Type to find an item.'),
        ('Pagination', '分頁控制', 'Previous and next for long lists.'),
        ('Modal', '彈出視窗', 'A window over the page that must be closed.'),
        ('Empty state', '空白狀態', 'What a list shows when it has nothing.'),
        ('Badge', '狀態標籤', 'A small coloured label, such as NEW or BETA.'),
        ('Stat card', '數據卡', 'One key number with its label.'),
        ('Data table', '資料表格', 'Rows and columns of records.'),
        ('Timeline', '時間線', 'Events or bookings in time order.'),
    ]),
    ('SPACE8 words 本店用語', [
        ('SPACE INFINITY', '無限空間球室', 'One of the two private rooms.'),
        ('SPACE ETERNITY', '永恆空間球室', 'The other private room.'),
        ('Space Pilot', 'Space Pilot 計分系統', 'The iPad scoring system beside each table.'),
        ('Spark', 'Spark 助手', 'The AI assistant inside admin.'),
        ('Space Pts', '會員積分', 'Points earned by spending.'),
        ('Space Wallet', '會員錢包', 'Balance that can pay for bookings.'),
        ('PREMIER', '優越會員', 'The higher membership tier.'),
        ('Site gate', '全站維修閘', 'Closes the whole site behind a password.'),
        ('UAT', '測試環境', 'Where changes are tried before going live.'),
        ('BETA', '測試版功能', 'Not public yet: admins and testers only.'),
        ('KPay', 'KPay 支付', 'One of the payment systems.'),
    ]),
]

# The admin area has no 404 of its own: a wrong admin address shows the website's 404, full screen.
next(s for s in SECTIONS if s['id'] == 'admin')['pages'].append(
    page('a-404', 'Page not found', '404 頁面', '/admin/any-wrong-address',
         ['A wrong admin address opens the same 8-ball 404, full screen without the menu.'], ('desk',), []))

# Booking confirmation e-mail: numbered parts on shots/email-zh.jpg (box units: 390 wide).
EMAIL_INTRO = [
    'Sent after every confirmed booking, including admin test bookings.',
    'Written in the language of the site the member booked on: Chinese or English.',
    'Admins also get Add to Apple Wallet (beta) under the card. If the card cannot be drawn, the plain QR is sent.',
]
EMAIL_BOXES = [
    (8, 12, 374, 134, 'Title and reference', '標題及預訂編號', 'Booking confirmed and the booking number.'),
    (11, 163, 368, 340, 'Member card', '會員卡', 'Name, member ID and entry QR code, with a link to the member page.'),
    (11, 514, 368, 374, 'Booking details', '預訂詳情', 'Room, date, time, member, payment, points, total and View booking.'),
    (11, 900, 368, 140, 'Venue address', '場地地址', 'Building, unit and Google Maps link.'),
    (11, 1045, 368, 442, 'How to find us', '到達指引', 'Entrance map and three steps to the door.'),
    (8, 1505, 374, 110, 'Help and footer', '協助及頁尾', 'WhatsApp, refund policy and notification settings.'),
]

# Admin daily tasks: (title, 中文, steps)
TASKS = [
    ('Make a test booking', '測試預訂', ['Book as usual on /book while signed in as admin.',
        'At payment choose 不佔時段 (slot stays open) then 付費 or 免費, or choose 維修測試 (slot shows as booked and syncs to the door system, no payment).',
        'Check the confirmation e-mail. Test bookings are not counted in revenue.']),
    ('Add a booking by hand', '手動新增預約', ['Open Today or Bookings.', 'Add the booking and check it on the Calendar.']),
    ('Block a table', '封枱', ['Open Block a table (/admin/maintenance).', 'Choose the room and time, or schedule maintenance.']),
    ('Check a booking change', '試算改期費用', ['Open /admin/bookings/change. Search for a confirmed booking or select it on the timetable. Choose a free slot of the same length.', 'Green slots keep the price and duration. Confirm the change once. Check email status before contacting the guest.', 'For a price difference, confirm cancellation only with approval. Cash paid and used Credit return as Credit. Earned points are reversed. The new slot is not reserved.']),
    ('Find a payment', '查付款', ['Open Payments (/admin/payment-log).', 'Look up the order and check it against the booking.']),
    ('Handle a violation', '處理違規', ['Open Violation cases.', 'Record smoking, damage or overtime, then follow notice and payment.']),
    ('E-mail members', '發送電郵', ['Open E-mail (/admin/email).', 'Write and preview before you send.']),
    ('Release a test version', '發佈版本', ['Open Version history (/admin/versions).', 'Press 發佈給所有人 on the test version. No redeploy is needed.']),
]
