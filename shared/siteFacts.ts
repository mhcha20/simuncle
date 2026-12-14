/**
 * Facts about the shop that appear in more than one place: the home page's
 * structured data (client/src/pages/Home.tsx) and the text the server writes
 * into the HTML it sends (server/seoContent.ts). Keep the two in step by
 * editing them here.
 */

export const SITE = {
  name: "SIM uncle",
  url: "https://simuncle.com",
  logo: "https://simuncle.com/manus-storage/simuncle-logo-new_0fbd503a.webp",
  foundingDate: "2024",
  whatsappDisplay: "+852 9888 5159",
  whatsappTel: "+852-9888-5159",
  whatsappUrl: "https://wa.me/85298885159",
} as const;

export interface HomeFaq {
  q: { zhTW: string; en: string };
  a: { zhTW: string; en: string };
}

export const HOME_FAQS: HomeFaq[] = [
  {
    q: { zhTW: "eSIM 係咩嚟？", en: "What is an eSIM?" },
    a: {
      zhTW: "eSIM（嵌入式 SIM）係內置於裝置的數碼 SIM 卡。你只需掃描 QR Code 即可即時啟用數據方案，無需換 SIM 卡。",
      en: "An eSIM (embedded SIM) is a digital SIM card built into your device. Instead of a physical SIM card, you scan a QR code to activate a data plan instantly — no SIM swap needed.",
    },
  },
  {
    q: { zhTW: "點樣啟用 eSIM？", en: "How do I activate my eSIM?" },
    a: {
      zhTW: "購買後，你會收到一封包含 QR Code 的電郵。前往手機設定 > 流動數據 > 新增 eSIM，掃描 QR Code 即可即時啟用。",
      en: "After purchase, you will receive a QR code by email. Go to your phone Settings > Mobile Data > Add eSIM, then scan the QR code. Your eSIM will be activated instantly.",
    },
  },
  {
    q: { zhTW: "哪些裝置支援 eSIM？", en: "Which devices support eSIM?" },
    a: {
      zhTW: "大多數現代智能手機支援 eSIM，包括 iPhone XS 及以後型號、Samsung Galaxy S20 及以後、Google Pixel 3 及以後。",
      en: "Most modern smartphones support eSIM, including iPhone XS and later, Samsung Galaxy S20 and later, Google Pixel 3 and later, and many other Android devices.",
    },
  },
  {
    q: {
      zhTW: "SIM uncle 覆蓋幾多個國家？",
      en: "How many countries does SIM uncle cover?",
    },
    a: {
      zhTW: "SIM uncle 提供覆蓋全球 200+ 個國家及地區的 eSIM 方案，包括日本、韓國、歐洲、美國、泰國、新加坡、澳洲等。",
      en: "SIM uncle offers eSIM plans for 200+ countries and regions worldwide, including Japan, South Korea, Europe, USA, Thailand, Singapore, Australia, and more.",
    },
  },
  {
    q: {
      zhTW: "可以同時使用 eSIM 和本地 SIM 卡嗎？",
      en: "Can I use eSIM and my local SIM at the same time?",
    },
    a: {
      zhTW: "可以！大多數雙 SIM 裝置讓你同時使用本地 SIM 卡接聽電話和短訊，同時使用 eSIM 在海外上網。",
      en: "Yes! Most dual-SIM devices let you use your local SIM for calls and SMS while using the eSIM for data abroad. This way you never miss calls from home.",
    },
  },
];
