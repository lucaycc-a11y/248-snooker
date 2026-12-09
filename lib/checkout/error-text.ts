import { readCookieLocale, type UiLocale } from '@/lib/i18n/client-locale'

// Customer-facing text for the reason codes prepare_checkout returns. The
// payment screens used to print the raw code (e.g. "audience_not_eligible").
const TEXT: Record<string, Record<UiLocale, string>> = {
  audience_not_eligible: {
    'zh-HK': '此優惠碼只適用於指定對象（例如新用戶），你的帳戶未符合資格。請移除優惠碼後再付款。',
    'zh-CN': '此优惠码只适用于指定对象（例如新用户），你的帐户未符合资格。请移除优惠码后再付款。',
    en: "This promo code is only for specific customers (for example new users), and your account isn't eligible. Remove the code and pay again.",
  },
  weekday_not_allowed: {
    'zh-HK': '此優惠碼不適用於你所選的日子。請移除優惠碼後再付款。',
    'zh-CN': '此优惠码不适用于你所选的日子。请移除优惠码后再付款。',
    en: "This promo code can't be used on the day you chose. Remove the code and pay again.",
  },
  time_not_allowed: {
    'zh-HK': '此優惠碼不適用於你所選的時段。請移除優惠碼後再付款。',
    'zh-CN': '此优惠码不适用于你所选的时段。请移除优惠码后再付款。',
    en: "This promo code can't be used for the time slot you chose. Remove the code and pay again.",
  },
  promo_not_stackable_with_credits: {
    'zh-HK': '此優惠碼不可與 Space Wallet 同時使用。請移除其中一項後再付款。',
    'zh-CN': '此优惠码不可与 Space Wallet 同时使用。请移除其中一项后再付款。',
    en: "This promo code can't be combined with Space Wallet. Remove one of them and pay again.",
  },
  usage_limit_reached: {
    'zh-HK': '此優惠碼已被領完。',
    'zh-CN': '此优惠码已被领完。',
    en: "This promo code has been fully redeemed.",
  },
  user_limit_reached: {
    'zh-HK': '你已用過此優惠碼，不能再次使用。',
    'zh-CN': '你已用过此优惠码，不能再次使用。',
    en: "You've already used this promo code and can't use it again.",
  },
  min_order_not_met: {
    'zh-HK': '未達此優惠碼的最低消費額。',
    'zh-CN': '未达此优惠码的最低消费额。',
    en: "The minimum spend for this promo code hasn't been reached.",
  },
  not_started: {
    'zh-HK': '此優惠碼尚未生效。',
    'zh-CN': '此优惠码尚未生效。',
    en: "This promo code isn't active yet.",
  },
  expired: {
    'zh-HK': '此優惠碼已過期。',
    'zh-CN': '此优惠码已过期。',
    en: "This promo code has expired.",
  },
  inactive: {
    'zh-HK': '此優惠碼暫時未能使用。',
    'zh-CN': '此优惠码暂时未能使用。',
    en: "This promo code isn't available right now.",
  },
  invalid: {
    'zh-HK': '無效的優惠碼。',
    'zh-CN': '无效的优惠码。',
    en: "Invalid promo code.",
  },
  insufficient_credits: {
    'zh-HK': 'Space Wallet 可用餘額不足，請重新選擇付款方式或調整使用金額。',
    'zh-CN': 'Space Wallet 可用余额不足，请重新选择付款方式或调整使用金额。',
    en: "Your Space Wallet balance is insufficient. Choose another payment method or adjust the amount used.",
  },
  credits_held_by_open_payment: {
    'zh-HK': 'Space Wallet 金額仍保留於上一張未完成的付款，稍後會自動釋放。請改用其他付款方式，或稍後再試。',
    'zh-CN': 'Space Wallet 金额仍保留于上一张未完成的付款，稍后会自动释放。请改用其他付款方式，或稍后再试。',
    en: "Your Space Wallet amount is still held by an unfinished payment and will be released automatically. Use another payment method or try again later.",
  },
  invalid_credits: {
    'zh-HK': 'Space Wallet 套用金額無效，請重新套用。',
    'zh-CN': 'Space Wallet 套用金额无效，请重新套用。',
    en: "The Space Wallet amount applied is invalid. Please apply it again.",
  },
  discount_selection_locked: {
    'zh-HK': '付款已發起，優惠已鎖定。如要更改，請返回選擇付款方式。',
    'zh-CN': '付款已发起，优惠已锁定。如要更改，请返回选择付款方式。',
    en: "Payment has started and your discount is locked. To change it, go back and choose a payment method again.",
  },
  booking_not_pending: {
    'zh-HK': '此預約已完成或已取消，請重新選擇時段。',
    'zh-CN': '此预约已完成或已取消，请重新选择时段。',
    en: "This booking is already completed or cancelled. Please choose a time slot again.",
  },
  booking_not_found: {
    'zh-HK': '找不到此預約，請重新選擇時段。',
    'zh-CN': '找不到此预约，请重新选择时段。',
    en: "We couldn't find this booking. Please choose a time slot again.",
  },
  booking_payment_processing: {
    'zh-HK': '系統正在確認你的付款，請稍候，無須再次付款。',
    'zh-CN': '系统正在确认你的付款，请稍候，无须再次付款。',
    en: "We're confirming your payment. Please wait, and don't pay again.",
  },
  payment_in_progress: {
    'zh-HK': '你的付款仍在處理中，現時未能取消或重新付款。請稍候，付款結果會自動確認，無須再次付款。',
    'zh-CN': '你的付款仍在处理中，现时未能取消或重新付款。请稍候，付款结果会自动确认，无须再次付款。',
    en: "Your payment is still processing, so it can't be cancelled or retried right now. The result will be confirmed automatically. Please don't pay again.",
  },
  checkout_locked: {
    'zh-HK': '你有另一筆付款正在進行（可能在另一部裝置或頁面）。請先完成或在該處取消；最長約 10 分鐘後將自動解除，以避免重複使用 Space Credit。',
    'zh-CN': '你有另一笔付款正在进行（可能在另一部装置或页面）。请先完成或在该处取消；最长约 10 分钟后将自动解除，以避免重复使用 Space Credit。',
    en: "You have another payment in progress (possibly on another device or page). Finish or cancel it there first. It clears automatically after about 10 minutes to avoid double use of Space Credit.",
  },
  payment_received: {
    'zh-HK': '我們已收到你的付款，正在確認訂單，無須再次付款。',
    'zh-CN': '我们已收到你的付款，正在确认订单，无须再次付款。',
    en: "We've received your payment and are confirming your order. Please don't pay again.",
  },
  hold_expired: {
    'zh-HK': '時段保留已過期，請重新選擇時段。',
    'zh-CN': '时段保留已过期，请重新选择时段。',
    en: "Your time slot hold has expired. Please choose a time slot again.",
  },
  points_redemption_retired: {
    'zh-HK': '積分已不能直接折抵，請改用 Space Wallet。',
    'zh-CN': '积分已不能直接折抵，请改用 Space Wallet。',
    en: "Points can no longer be redeemed directly. Please use Space Wallet instead.",
  },
}

/** Friendly text for a known checkout reason code, otherwise the input unchanged. */
export function checkoutErrorText(code: string, locale?: UiLocale): string {
  return TEXT[code]?.[locale ?? readCookieLocale()] ?? code
}
