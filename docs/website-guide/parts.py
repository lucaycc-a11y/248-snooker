"""Part names for every page.

SECTIONS_BY_PAGE: long public pages, one thumbnail per part.
    (locator, scroll offset px, English name, 中文名稱, what it does)
    An offset of None means: force the block visible and shoot just that element.
BOXES: single screens, numbered boxes drawn on the screenshot.
    (x, y, w, h, English name, 中文名稱, what it does)
    Coordinates are read off the screenshot scaled to 860px wide (desktop)
    or 390px wide (phone). Re-check them when a screenshot is retaken.
"""

SECTIONS_BY_PAGE = {
    'home': [
        ('main > section >> nth=0', 0, 'Hero', '主視覺區', 'Slogan, Book now and Learn more buttons over the 3D table.'),
        ('main > section >> nth=1', 0, 'Feature carousel', '特色輪播卡', 'Swipe cards: tables, lighting, AI match assistant, entry. + opens details.'),
        ('main > section >> nth=2', 600, 'Space Pilot showcase', 'Space Pilot 展示區', 'Scroll story introducing the iPad scoring system.'),
        ('main > section >> nth=3', 900, 'How it works', '使用步驟', 'Numbered steps from choosing a time to entering the room.'),
        ('main > section.pricing-section', 0, 'Pricing cards', '收費卡', 'Hourly rates for morning, afternoon and evening.'),
        ('main > section >> nth=5', 0, 'Membership block', '會員制度區', 'Automatic membership and welcome points.'),
        ('#home-faq', 0, 'FAQ accordion', '常見問題摺疊清單', 'Open a question for the rules, practice tips or booking details.'),
    ],
    'venue': [
        ('main > div > section >> nth=0', 900, 'Photo gallery hero', '相片展示主視覺', 'Moving photo ring with the venue headline.'),
        ('main > div > section >> nth=1', 0, 'Room viewer', '球室瀏覽器', 'The two rooms, SPACE INFINITY and SPACE ETERNITY.'),
        ('main > div > div:not(style) >> nth=0', None, 'Why us', '選擇理由', 'Online booking, self entry, no smoking, cleaning.'),
        ('main > div > section >> nth=2', None, 'Pricing cards', '收費卡', 'Rates by time of day.'),
        ('.service-section', 0, 'Service steps', '服務流程', 'Step by step: book, pay, enter, play.'),
        ('.notes-section', 0, 'House rules', '留意事項', 'Numbered rules, such as 8 people per room.'),
        ('.weather-section', 0, 'Weather notice', '惡劣天氣安排', 'What happens under typhoon or black rain signals.'),
        ('.how-to-go-section', 0, 'Directions', '前往方法', 'Address, MTR route and map.'),
    ],
    'about': [
        ('main > div > div >> nth=0', 0, 'Photo ring hero', '環形相片主視覺', 'Photos around the slogan, with Book and Venue buttons.'),
        ('main > div > div >> nth=0', 1700, 'Scroll story', '捲動故事', 'Large photo and caption change as you scroll.'),
        ('main > div > section >> nth=0', 150, 'Statement banner', '標語橫幅', 'The "no interruptions, full focus" message.'),
        ('main > div > section >> nth=1', 0, 'Contact block', '聯絡資料區', 'Address, WhatsApp and other contacts.'),
    ],
    'membership': [
        ('main > div > div >> nth=0', 0, 'Hero', '主視覺區', 'Join now and sign in.'),
        ('main > div > section >> nth=0', 0, 'Benefit statements', '會員好處', 'Earn points, spend points, welcome reward, QR entry.'),
        ('main > div > section >> nth=1', 0, 'Member card preview', '會員卡預覽', 'One QR code for the whole venue.'),
        ('main > div > section >> nth=2', 0, 'Points scheme', '積分計劃', 'How points are earned and converted.'),
        ('main > div > section >> nth=3', 0, 'Safety and support', '安全與支援', 'Payment, privacy, QR and venue safety.'),
        ('main > div > section >> nth=4', 0, 'Closing call to action', '結尾行動呼籲', 'Book now or sign in.'),
    ],
    'spacepilot': [
        ('main > div >> nth=0', 0, 'Hero', '主視覺區', 'Headline and "My Space Pilot" button.'),
        ('main > div >> nth=0', 1100, 'iPad showcase', 'iPad 展示', 'Scroll past the intro to see the four steps in order.'),
        ('main > div >> nth=0', 2500, 'Feature story', '功能介紹', 'Scroll through scoring and records.'),
        ('text=兩間房，一場對戰。', -140, 'Linked rooms', '雙房連線', 'Two rooms share one match.'),
        ('text=查看你的戰績', -140, 'Records entry', '戰績入口', 'Open your own match history.'),
        ('text=常見問題 >> nth=0', -140, 'FAQ', '常見問題', 'Questions about Space Pilot.'),
    ],
    'blog': [
        ('main > header', 0, 'Page header', '頁首標題區', 'Title, article count and language switch.'),
        ('main > section >> nth=0', -90, 'Featured banner', '專題橫幅', 'Public Space Pilot user guide.'),
        ('main > div >> text=搜尋指南', -120, 'Search and filters', '搜尋及分類篩選', 'Search in English or Chinese and filter by topic.'),
        ('text=由這裏開始', -120, 'Start here', '入門推薦', 'First articles for newcomers.'),
        ('text=技巧進階', -120, 'Category grid', '分類文章格', 'Article cards by topic.'),
    ],
    'pilot-guide': [
        ('body', 0, 'Guide hero', '指南主視覺', 'Introduction and feature chips.'),
        ('#tc-s1', -90, 'Contents and step list', '目錄及步驟清單', 'Side menu and numbered check-in steps.'),
        ('#tc-s2 figure', -90, 'Annotated screenshot', '標註截圖', 'iPad screen with numbered buttons.'),
        ('#tc-s3', -90, 'Flow strip', '流程列', 'Choose game, format, players, start.'),
    ],
}

# Parts that appear on most public pages: (locator, name, 中文, what it does, page to shoot, phone?)
COMMON = [
    ('nav.nav-bar', 'Navigation bar', '導覽列', 'Logo, main menu and Sign in button.', '/venue', False),
    ('footer.footer-root', 'Footer', '頁尾', 'Contacts, legal links and the SPACE8 copyright notice.', '/venue', False),
    ('viewport', 'Phone menu', '手機選單（漢堡選單）', 'Opened by the three-line button at the top right.', '/venue', True),
]

def B(x1, y1, x2, y2, name, zh, desc):
    return (x1, y1, x2 - x1, y2 - y1, name, zh, desc)


BOXES = {
    # ---- public single screens (860px-wide screenshot) ----
    'book': [
        B(116, 12, 745, 46, 'Progress stepper', '步驟列', 'Choose time, sign in, pay, confirm; arrow goes back.'),
        B(118, 79, 519, 445, 'Date picker', '日期選擇器', 'Month calendar; today is highlighted.'),
        B(118, 462, 330, 520, 'Time heading and legend', '時段標題及圖例', 'Free, selected and booked colours; room slots follow.'),
        B(540, 59, 742, 238, 'Booking summary', '預訂摘要卡', 'Date, time and the Continue button.'),
        B(540, 254, 742, 332, 'Selected slots panel', '已選時段欄', 'Lists the slots you picked.'),
    ],
    'login': [
        B(361, 128, 504, 202, 'Brand header', '品牌標題', 'Logo and page title.'),
        B(324, 219, 536, 311, 'Social sign-in buttons', '第三方登入按鈕', 'Continue with Apple or Google.'),
        B(324, 321, 536, 355, 'E-mail / phone button', '電郵或手機登入按鈕', 'Use a password or a six-digit code. On supported devices, select the suggested code to fill it in.'),
        B(355, 363, 505, 406, 'Help and consent text', '輔助及同意文字', 'Password sign-in link and terms.'),
    ],
    'faq': [
        B(138, 82, 285, 148, 'Section title', '區塊標題', 'Heading and short introduction.'),
        B(140, 182, 720, 237, 'Accordion row', '摺疊項目', 'Tap to open the answer and follow links to relevant guides.'),
        B(695, 195, 723, 223, 'Expand icon', '展開符號', 'The + opens and closes the row.'),
    ],
    'legal': [
        B(26, 10, 842, 44, 'Navigation bar', '導覽列', 'Logo, menu and Sign in.'),
        B(152, 98, 708, 138, 'Page title', '頁面標題', 'Legal documents.'),
        B(153, 160, 707, 199, 'Search box', '搜尋欄', 'Search the terms by keyword.'),
        B(168, 245, 710, 280, 'Tab bar', '分頁標籤列', 'Switch between the eight documents.'),
        B(153, 335, 707, 508, 'Document body', '條款內文', 'Title, important notice and numbered clauses.'),
    ],
    '404': [
        B(284, 126, 566, 253, 'HTTP 404 with 8-ball', '8 號球錯誤代碼', 'Tap the 8-ball to try the scoreboard without signing in.'),
        B(378, 285, 482, 310, 'Hint pill', '提示膠囊標籤', 'Invites you to tap the ball.'),
        B(300, 322, 560, 363, 'Message', '提示文字', 'Explains the page does not exist.'),
        B(339, 384, 426, 415, 'Primary button', '主要按鈕', 'Book now.'),
        B(433, 384, 522, 415, 'Secondary button', '次要按鈕', 'Back to the home page.'),
    ],
    # ---- member (390px-wide phone screenshot) ----
    'm-home': [
        B(0, 0, 390, 60, 'Top bar', '頂部列', 'Back button and page title.'),
        B(14, 78, 372, 303, 'Membership card', '會員卡', 'Name, tier, member number and entry QR code.'),
        B(14, 376, 140, 396, 'Enlarge QR link', '放大 QR 碼連結', 'Show the QR full screen for the door.'),
        B(16, 493, 374, 538, 'Venue address row', '場地地址列', 'Floor and unit; tap for the address and map.'),
        B(2, 563, 389, 783, 'Shortcut tiles', '功能方格', 'Help, Space Pilot, Space Pts, Inbox.'),
        B(16, 795, 374, 842, 'Guide banner', '指南橫幅', 'Opens the public Space Pilot user guide.'),
    ],
    'm-history': [
        B(0, 0, 390, 60, 'Top bar', '頂部列', 'Back button and page title.'),
        B(135, 250, 255, 390, 'Empty state', '空白狀態', 'Shown when there is nothing to list.'),
        B(142, 401, 248, 441, 'Call-to-action button', '行動按鈕', 'Book now.'),
    ],
    'm-points': [
        B(20, 60, 369, 443, 'Points card', '積分卡', 'Tier, lifetime points and progress bar to HK$10.'),
        B(43, 345, 345, 421, 'Stat boxes', '數據方格', 'Amount sent to wallet and points converted.'),
        B(20, 458, 369, 509, 'Action buttons', '操作按鈕', 'Book now or open the wallet.'),
        B(20, 579, 336, 623, 'Filter chips', '篩選標籤', 'All, earned, to wallet, deducted.'),
        B(20, 650, 369, 767, 'Transaction list', '交易清單', 'Grouped by month; one row per change.'),
    ],
    'm-wallet': [
        B(20, 60, 369, 283, 'Balance card', '餘額卡', 'Member number and usable balance.'),
        B(20, 298, 369, 349, 'Action buttons', '操作按鈕', 'Book now or view points.'),
        B(20, 378, 369, 421, 'Tabs', '分頁標籤', 'All, used, added, offers.'),
        B(80, 465, 310, 665, 'Empty state', '空白狀態', 'No transactions yet.'),
        B(20, 725, 369, 787, 'How it works', '說明摺疊欄', 'Expandable explanation.'),
    ],
    'm-inbox': [
        B(0, 0, 390, 60, 'Top bar', '頂部列', 'Back arrow and title.'),
        B(20, 62, 370, 109, 'Category tabs', '分類標籤', 'All, wallet, offers, system.'),
        B(95, 155, 295, 283, 'Empty state', '空白狀態', 'No notices yet.'),
    ],
    'm-pilot': [
        B(16, 86, 374, 155, 'Guide banner', '指南橫幅', 'Link to the user guide.'),
        B(14, 172, 335, 197, 'Section title', '區塊標題', 'Your personal Space Pilot records.'),
        B(16, 222, 374, 271, 'Segmented control', '分段切換', 'Overview, matches and photos.'),
        B(16, 291, 374, 484, 'Stat tiles', '戰績方格', 'Matches, wins, win rate, longest streak.'),
        B(16, 505, 374, 584, 'Top opponent card', '最常對手卡', 'Who you play most.'),
        B(16, 604, 374, 838, 'AI analysis card', 'AI 分析卡', 'Written summary and tips; can be re-run.'),
    ],
    'm-settings': [
        B(16, 85, 374, 402, 'Profile card', '個人資料卡', 'Name, phone and e-mail (read only).'),
        B(16, 427, 374, 614, 'Preference switches', '設定開關', 'Booking, points and offer notices.'),
        B(40, 637, 320, 708, 'Language buttons', '語言按鈕', 'Traditional, Simplified, English (admins).'),
        B(16, 757, 374, 815, 'Sign-out button', '登出按鈕', 'Ends the session.'),
    ],
    'm-help': [
        B(250, 14, 380, 45, 'Header shortcut', '頂部捷徑', 'Jump to the entry QR.'),
        B(16, 85, 374, 187, 'Entry QR card', '入場 QR 卡', 'View the entry pass.'),
        B(16, 214, 200, 238, 'Section title', '區塊標題', 'Refunds and rescheduling.'),
        B(16, 255, 374, 662, 'Accordion list', '摺疊清單', 'Common questions.'),
        B(16, 686, 374, 843, 'Contact card', '聯絡卡', 'WhatsApp or e-mail.'),
    ],
    'm-safety': [
        B(16, 85, 374, 215, 'Intro card', '引言卡', 'Where the rules come from.'),
        B(16, 239, 374, 357, 'Rule card', '守則卡', 'Icon, rule title and explanation.'),
        B(16, 381, 374, 843, 'Rule list', '守則清單', 'People limit, minors, smoking, pets.'),
    ],
    'm-manage': [
        B(0, 62, 390, 113, 'Tab bar', '分頁標籤列', 'Home, personal info, security, privacy.'),
        B(16, 138, 374, 327, 'Account overview card', '帳戶概覽卡', 'Name, e-mail and phone.'),
        B(16, 352, 374, 597, 'Menu rows', '選項列', 'Open each settings area.'),
    ],
    # ---- admin (860px-wide desktop screenshot) ----
    'a-layout': [
        B(8, 52, 165, 370, 'Sidebar menu', '側邊欄選單', 'All sections; the current one opens its sub-pages.'),
        B(10, 376, 160, 486, 'Quick-add card', '快速新增卡', 'Add a booking for a phone or walk-in guest.'),
        B(10, 492, 160, 520, 'Report problem', '回報問題按鈕', 'Send a bug report.'),
        B(192, 17, 222, 47, 'Collapse button', '收合按鈕', 'Hide or show the sidebar.'),
        B(230, 17, 447, 47, 'Global search', '全域搜尋', 'Pages, booking numbers or members (⌘K).'),
        B(455, 17, 516, 47, 'Language and quick booking', '語言及快速預訂', 'Two round icon buttons.'),
        B(575, 17, 605, 47, 'Theme switch', '深淺色切換', 'Light or dark.'),
        B(610, 17, 694, 47, 'Role selector', '角色選單', 'Super admin or admin view.'),
        B(699, 17, 822, 47, 'Account', '帳戶', 'Signed-in person.'),
    ],
    'a-home': [
        B(672, 99, 843, 131, 'Primary buttons', '主要按鈕', "Today's bookings or add a booking."),
        B(188, 133, 840, 367, 'Stat cards', '數據卡', 'Income, bookings, playing now, to handle; arrow opens details.'),
        B(188, 378, 840, 518, 'Room timeline', '房間時間表', 'Bookings per room across the day; red line is now.'),
    ],
    'a-today': [
        B(655, 103, 842, 133, 'Test toggle and add', '測試開關及新增按鈕', 'Show test bookings; add one.'),
        B(188, 135, 520, 168, 'Counters', '計數列', 'Today, in play, upcoming, unpaid.'),
        B(188, 171, 840, 331, 'Income card', '收入卡', 'Total and split by table.'),
        B(188, 343, 840, 521, 'Trend chart', '趨勢圖', 'Bookings three days either side.'),
    ],
    'a-calendar': [
        B(200, 112, 828, 148, 'Month switcher', '月份切換', 'Previous / next month and total bookings.'),
        B(198, 160, 830, 485, 'Calendar grid', '日曆格', 'Tap a day to see bookings.'),
        B(200, 494, 440, 512, 'Colour legend', '顏色圖例', 'Free, normal, busy.'),
    ],
    'a-bookings': [
        B(634, 102, 842, 132, 'Toggle and add', '開關及新增按鈕', 'Show test bookings or add one. Open a card in 更改／取消預約 to move or cancel it. For new bookings, select the matching customer card.'),
        B(188, 132, 842, 178, 'Filter bar', '篩選列', 'Keyword, status and date range.'),
        B(188, 180, 840, 257, 'Data table', '資料表格', 'Code, guest, time, table, amount, status.'),
        B(188, 264, 840, 300, 'Pagination', '分頁控制', 'Count, previous and next.'),
    ],
    'a-maintenance': [
        B(188, 100, 840, 171, 'Status banner', '狀態列', 'Open or paused; save changes.'),
        B(188, 186, 840, 281, 'Instant pause switch', '即時暫停開關', 'Stop all new bookings now.'),
        B(188, 294, 840, 508, 'Schedule form', '排程表格', 'Start, end and reason shown to guests.'),
    ],
    'a-members': [
        B(188, 132, 840, 225, 'Stat cards', '數據卡', 'Total, new, with bookings, returning.'),
        B(188, 237, 840, 387, 'Ask-AI panel', 'AI 問答欄', 'Question box and suggested prompts.'),
        B(188, 402, 840, 457, 'Search and view', '搜尋及檢視', 'Keyword, sort, card or table view.'),
        B(188, 462, 700, 490, 'Filter chips', '篩選標籤', 'New, never booked, returning, blacklist.'),
    ],
    'a-follow-ups': [
        B(188, 132, 840, 214, 'Stat cards', '數據卡', 'Unpaid, registered only, failed.'),
        B(198, 240, 590, 272, 'List switch and search', '名單切換及搜尋', 'Pick the group to follow up.'),
        B(198, 279, 545, 311, 'Period selector', '期間選擇', '7 to 90 days.'),
        B(188, 314, 840, 382, 'Result list', '結果清單', 'Contact by WhatsApp, phone or e-mail.'),
    ],
    'a-cases': [
        B(188, 129, 335, 155, 'Status filter', '狀態篩選', 'Open, paid, all.'),
        B(508, 129, 570, 157, 'New case', '新增個案按鈕', 'Open a violation case.'),
        B(762, 129, 842, 155, 'Test case', '測試個案按鈕', 'Create a trial case.'),
        B(188, 169, 840, 217, 'Case list', '個案清單', 'One row per case.'),
    ],
    'a-notifications': [
        B(188, 101, 840, 173, 'Action bar', '操作列', 'Description and New template.'),
        B(188, 189, 840, 291, 'Template list', '範本清單', 'Saved message templates.'),
    ],
    'a-cs': [
        B(188, 116, 399, 150, 'Section tabs', '分頁標籤', 'Tickets, identity verification, payment links, Spark and reply templates.'),
        B(212, 192, 828, 248, 'Filter and new ticket', '篩選及新工單', 'Status, search and create.'),
        B(188, 255, 842, 345, 'Ticket list', '工單清單', 'Open a ticket or choose verification or payment directly.'),
    ],
    'a-cs-spark': [
        B(188, 101, 399, 135, 'Section tabs', '分頁標籤', 'Switch support tools.'),
        B(202, 184, 828, 300, 'Question box', '提問欄', 'Ask about payments, bookings or logs.'),
        B(200, 306, 268, 336, 'Send button', '送出按鈕', 'Read only: changes nothing.'),
    ],
    'a-cs-templates': [
        B(188, 157, 360, 187, 'New template', '新增範本按鈕', 'With placeholder names.'),
        B(188, 198, 840, 299, 'Template list', '範本清單', 'Saved replies.'),
        B(188, 309, 840, 388, 'Customer search', '客人搜尋', 'Pick who the reply is for.'),
        B(188, 401, 840, 503, 'Apply template', '套用範本', 'Choose a template and fill the result.'),
    ],
    'a-revenue': [
        B(188, 101, 413, 135, 'Report tabs', '報表分頁', 'Revenue, sales, daily, monthly.'),
        B(769, 157, 842, 187, 'Export button', '匯出按鈕', 'Download Excel.'),
        B(188, 203, 840, 335, 'Filter panel', '篩選面板', 'Period, dates, payment method.'),
        B(196, 363, 832, 518, 'Stat cards', '數據卡', 'Income, bookings, average, refunds, discounts, net.'),
    ],
    'a-payment-log': [
        B(188, 101, 453, 135, 'Section tabs', '分頁標籤', 'Monitor, reconcile, order and customer lookup.'),
        B(683, 155, 842, 183, 'Refresh controls', '更新控制', 'Test orders, refresh, auto reconcile.'),
        B(188, 194, 842, 231, 'Health banner', '狀態橫幅', 'Whether anything needs attention.'),
        B(188, 245, 842, 313, 'Stat cards', '數據卡', 'Received, pending, to handle, 7 days.'),
        B(188, 328, 842, 418, 'Single booking lookup', '單一訂位查詢', 'Search by booking or order number.'),
        B(188, 431, 842, 508, 'Action queue', '待處理清單', 'Items that need a person.'),
    ],
    'a-space8': [
        B(760, 100, 842, 130, 'Export PDF', '匯出 PDF 按鈕', 'Save the expense report.'),
        B(188, 146, 840, 230, 'Stat cards', '數據卡', 'Spent, claimed, unclaimed, capital left.'),
        B(188, 245, 840, 515, 'Claim table', 'Claim 進度表', 'Per person, with Record claim.'),
    ],
    'a-spark': [
        B(189, 112, 311, 175, 'Conversation list', '對話清單', 'New chat and history.'),
        B(400, 160, 780, 300, 'Welcome', '歡迎區', 'What Spark can do.'),
        B(408, 328, 822, 508, 'Prompt cards', '建議提問卡', 'Tap to ask a common question.'),
    ],
    'a-spark-log': [
        B(764, 100, 842, 130, 'Back button', '返回按鈕', 'Return to Spark.'),
        B(188, 152, 484, 178, 'Status filter', '狀態篩選', 'Done, undone, waiting, rejected, failed.'),
        B(188, 195, 840, 240, 'Log list', '紀錄清單', 'Every proposed change.'),
    ],
    'a-settings': [
        B(188, 100, 842, 202, 'Venue form', '場地表格', 'Currency, maximum hours, opening times.'),
        B(188, 217, 842, 414, 'Pricing form', '收費表格', 'Base and 2-hour discount rate per period.'),
        B(188, 428, 842, 535, 'Tier form', '會員級別表格', 'Points threshold, discount, multiplier.'),
    ],
    'a-promos': [
        B(188, 127, 322, 153, 'Shortcut links', '捷徑連結', 'Bookings, revenue, follow-ups.'),
        B(188, 166, 840, 323, 'Promo code panel', '優惠碼面板', 'Add and disable codes.'),
        B(188, 336, 362, 365, 'View switch', '檢視切換', 'Coupons or campaigns.'),
        B(188, 379, 842, 431, 'Coupon templates', '優惠券範本', 'Create new coupons.'),
    ],
    'a-email': [
        B(188, 101, 330, 131, 'Tabs', '分頁標籤', 'Write, templates, send log.'),
        B(188, 139, 842, 173, 'Subject and actions', '主旨及操作', 'Subject, blocks/HTML, save, send.'),
        B(188, 181, 383, 518, 'Writing tools', '撰寫工具欄', 'AI draft and content blocks.'),
        B(392, 181, 636, 518, 'Live preview', '即時預覽', 'Desktop or phone view.'),
        B(647, 181, 842, 518, 'Style panel', '樣式面板', 'Colours and preview text.'),
    ],
    'a-blog': [
        B(188, 129, 842, 166, 'Notice', '提示框', 'How publishing works.'),
        B(188, 193, 842, 236, 'Stat cards', '數據卡', 'Total, published, scheduled, drafts.'),
        B(188, 247, 842, 278, 'Search and new post', '搜尋及新增文章', 'Find or create.'),
        B(188, 282, 420, 308, 'Status chips', '狀態標籤', 'Filter by state.'),
        B(188, 312, 842, 352, 'Article list', '文章清單', 'Drag to reorder.'),
    ],
    'a-ai-settings': [
        B(188, 100, 300, 128, 'Language tabs', '語言分頁', 'Settings per language.'),
        B(188, 144, 842, 332, 'Greeting and prompts', '問候語及建議提問', 'What the chat opens with.'),
        B(188, 336, 842, 390, 'Tone selector', '語氣選單', 'How the AI sounds.'),
        B(188, 402, 842, 520, 'Extra instructions', '附加指示欄', 'Added on top of the base prompt.'),
    ],
    'a-site-gate': [
        B(188, 100, 842, 133, 'Gate switch', '維修閘開關', 'Close or open the site.'),
        B(188, 146, 842, 208, 'Gate password', '通行密碼欄', 'Set a new password.'),
        B(188, 223, 842, 307, 'IP allow list', 'IP 白名單', 'Addresses that always get in.'),
        B(188, 336, 842, 455, 'Access log', '存取記錄', 'Attempts, with filters.'),
    ],
    'a-activity': [
        B(188, 102, 454, 134, 'Log tabs', '記錄分頁', 'Activity, errors, audit, bug reports.'),
        B(188, 176, 842, 322, 'Health cards', '健康指標卡', 'Last payment, failures, stuck items.'),
        B(188, 324, 842, 350, 'Filters', '篩選列', 'Type, period, problems only.'),
        B(188, 353, 842, 432, 'Timeline', '時間線', 'Events in order.'),
    ],
    'a-team': [
        B(188, 110, 842, 192, 'Invite form', '邀請表格', 'E-mail and role.'),
        B(188, 207, 842, 256, 'Admin row', '管理員列', 'Account, role and status.'),
        B(188, 270, 842, 402, 'Test mode', '測試模式卡', 'Mark that admin\'s payments as test.'),
        B(188, 417, 842, 535, 'Payment choice', '支付系統卡', 'Per-admin payment system.'),
    ],
    'a-payment-system': [
        B(200, 168, 842, 230, 'Public system selector', '公開系統選擇', 'KPay, Stripe or PaymentX.'),
        B(200, 244, 842, 330, 'Per-account override', '指定帳戶', 'Test a system on chosen accounts.'),
        B(188, 358, 842, 478, 'Return-page option', '付款返回頁設定', 'Off, or admins only.'),
        B(188, 493, 842, 535, 'PaymentX card', 'PaymentX 卡', 'Hosted cashier under test.'),
    ],
    'a-pilot': [
        B(188, 68, 370, 98, 'Page title', '頁面標題', 'Live patrol view.'),
        B(188, 132, 700, 160, 'Live board area', '實時看板', 'Room scores, time left and remote actions (needs a connected iPad).'),
    ],
    'a-versions': [
        B(188, 148, 842, 275, 'Version card', '版本卡', 'Number, status and changes.'),
        B(202, 231, 284, 263, 'Release button', '發佈按鈕', 'Release a test version to everyone.'),
        B(188, 289, 842, 538, 'Older versions', '較早版本', 'Added, changed and removed items.'),
    ],
    'a-qr-generator': [
        B(188, 135, 842, 187, 'Lookup bar', '查詢列', 'Booking number or member ID.'),
        B(370, 225, 660, 300, 'Result area', '結果區', 'The QR code appears here.'),
    ],
    'a-lockers': [
        B(188, 98, 264, 123, 'Add locker', '新增儲物櫃按鈕', 'Create a locker.'),
        B(188, 136, 842, 190, 'Stat cards', '數據卡', 'Total, free, in use, under repair.'),
        B(188, 204, 545, 222, 'Filters', '篩選列', 'By state and booking.'),
        B(188, 243, 842, 372, 'Locker list', '儲物櫃清單', 'Shows each locker.'),
    ],
    'a-door-lock': [
        B(188, 100, 842, 138, 'Device status', '裝置狀態', 'Online or offline.'),
        B(188, 165, 842, 222, 'Quick actions', '快捷操作', 'Open the main door or a room.'),
        B(188, 250, 842, 438, 'Backup codes', '後備密碼卡', 'Load or rotate time-based codes.'),
        B(188, 466, 842, 503, 'Admin QR', '管理員 QR', 'Make a new entry QR.'),
    ],
    'a-wallet-beta': [
        B(188, 133, 842, 207, 'Add to list', '加入名單', 'Search a member.'),
        B(188, 223, 842, 281, 'Test list', '測試名單', 'Who can add the pass.'),
    ],
    'a-hidden-users': [
        B(188, 133, 842, 303, 'Hide account form', '隱藏帳戶表格', 'Find the account and give a reason.'),
        B(188, 319, 842, 358, 'Hidden list', '已隱藏清單', 'Accounts left out of totals.'),
    ],
    'a-christmas': [
        B(188, 102, 842, 146, 'Explanation', '說明文字', 'Only chosen admins see the theme.'),
        B(188, 158, 842, 198, 'Admin toggle row', '管理員開關列', 'Turn the preview on for a person.'),
    ],
}

# Area of the admin screenshot without the sidebar and top bar (x, y, w, h).
ADMIN_CONTENT = (172, 64, 688, 474)

BOXES['a-404'] = BOXES['404']
