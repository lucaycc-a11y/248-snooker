// Security / Vulnerability Disclosure Policy (zh-HK). New document — needs the
// same legal review as the other tabs before going live.
import type { LegalDocument } from './types'

export const securityZhHK: LegalDocument = {
  title: "網絡安全及漏洞通報政策",
  intro: "Space8 重視會員資料及網站安全。如你發現本網站（space8.com.hk）或相關服務可能存在安全漏洞，歡迎按以下方式負責任地通知我們。",
  sections: [
    {
      title: "如何通報",
      body: "請電郵至 info@space8.com.hk，標題註明「Security」，並提供：受影響的網址或功能、重現步驟、可能影響，以及你的聯絡方式。請勿在通報中附上他人的個人資料或付款資料。\n本政策的機器可讀版本載於 https://space8.com.hk/.well-known/security.txt。",
    },
    {
      title: "我們的承諾",
      body: "我們會在 5 個工作天內確認收到通報，評估後告知處理進度，並在修正後通知你。對於真誠、按本政策進行的研究，我們不會採取法律行動。",
    },
    {
      title: "測試守則",
      body: "請只測試你自己的帳戶，不要存取、修改或刪除他人資料；不要進行阻斷服務、大量自動掃描、社交工程或實體入侵（包括場地門禁）；不要進行真實付款或濫用優惠、積分；發現問題後請停止測試並盡快通知我們，在修正前請勿公開。",
    },
    {
      title: "不在範圍內",
      body: "第三方服務本身（例如付款平台、Google、Supabase）的漏洞請直接通報相關供應商。缺少個別安全標頭而無實際影響、需要已被入侵裝置的攻擊，以及垃圾訊息類問題，一般不在範圍內。",
    },
  ],
}
