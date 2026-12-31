// Security / Vulnerability Disclosure Policy (zh-CN). Mirrors security.zh-HK.ts.
import type { LegalDocument } from './types'

export const securityZhCN: LegalDocument = {
  title: "网络安全及漏洞通报政策",
  intro: "Space8 重视会员资料及网站安全。如你发现本网站（space8.com.hk）或相关服务可能存在安全漏洞，欢迎按以下方式负责任地通知我们。",
  sections: [
    {
      title: "如何通报",
      body: "请电邮至 info@space8.com.hk，标题注明「Security」，并提供：受影响的网址或功能、重现步骤、可能影响，以及你的联络方式。请勿在通报中附上他人的个人资料或付款资料。\n本政策的机器可读版本载于 https://space8.com.hk/.well-known/security.txt。",
    },
    {
      title: "我们的承诺",
      body: "我们会在 5 个工作天内确认收到通报，评估后告知处理进度，并在修正后通知你。对于真诚、按本政策进行的研究，我们不会采取法律行动。",
    },
    {
      title: "测试守则",
      body: "请只测试你自己的帐户，不要存取、修改或删除他人资料；不要进行阻断服务、大量自动扫描、社交工程或实体入侵（包括场地门禁）；不要进行真实付款或滥用优惠、积分；发现问题后请停止测试并尽快通知我们，在修正前请勿公开。",
    },
    {
      title: "不在范围内",
      body: "第三方服务本身（例如付款平台、Google、Supabase）的漏洞请直接通报相关供应商。缺少个别安全标头而无实际影响、需要已被入侵装置的攻击，以及垃圾讯息类问题，一般不在范围内。",
    },
  ],
}
