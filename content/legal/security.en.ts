// Security / Vulnerability Disclosure Policy (en). Mirrors security.zh-HK.ts.
import type { LegalDocument } from './types'

export const securityEn: LegalDocument = {
  title: "Security and Vulnerability Disclosure Policy",
  intro: "Space8 takes the security of member data and this website seriously. If you believe you have found a security vulnerability in space8.com.hk or a related service, please report it to us responsibly as described below.",
  sections: [
    {
      title: "How to report",
      body: "Email info@space8.com.hk with \"Security\" in the subject line. Include the affected URL or feature, steps to reproduce, the likely impact, and how to contact you. Do not include other people's personal or payment data in your report.\nA machine-readable version of this policy is at https://space8.com.hk/.well-known/security.txt.",
    },
    {
      title: "What we commit to",
      body: "We will acknowledge your report within 5 business days, keep you updated while we assess it, and let you know when it is fixed. We will not take legal action against good-faith research that follows this policy.",
    },
    {
      title: "Rules for testing",
      body: "Only test against your own account. Do not access, change or delete other people's data. No denial of service, high-volume automated scanning, social engineering or physical intrusion (including venue door access). Do not make real payments or abuse coupons or points. Stop testing once you find an issue, report it promptly, and do not disclose it publicly until it is fixed.",
    },
    {
      title: "Out of scope",
      body: "Vulnerabilities in third-party services themselves (for example payment providers, Google or Supabase) should be reported to that vendor. Missing security headers with no demonstrated impact, attacks that require an already compromised device, and spam-type issues are generally out of scope.",
    },
  ],
}
