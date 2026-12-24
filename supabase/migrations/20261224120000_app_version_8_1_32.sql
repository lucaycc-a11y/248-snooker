INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.32', now(),
  ARRAY['會員頁 Space Pilot：更換／刪除頭像（手機直接上載）', '會員頁相片：點開後大掣分享、下載、刪除', '預約確認頁：文字地址及「詳細地址」掣', 'Space Pilot 介紹頁：打卡拍照及回顧卡文字介紹'],
  ARRAY['手機及平板：3D 捲動特效改為靜態相片（場地、Space Pilot、主頁、關於）', '壓縮網站大圖', '手機上滑過地圖不再卡住頁面', '會員頁手機版：地址移到快捷掣之前，一行顯示、撳開睇地圖', '對戰紀錄：雙人移到左邊並加圖示，結果只分勝、負、平手', '確認頁「返回主頁」改為普通連結'],
  ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
