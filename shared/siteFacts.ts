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
  /** Company that runs the shop */
  legalName: "Simuncle.com",
  email: "support@simuncle.com",
  foundingDate: "2024",
  whatsappDisplay: "+852 9888 5159",
  whatsappTel: "+852-9888-5159",
  whatsappUrl: "https://wa.me/85298885159",
} as const;

export type SiteLang = "zh-TW" | "zh-CN" | "en" | "ja" | "ko" | "th";
type FaqKey = "zhTW" | "zhCN" | "en" | "ja" | "ko" | "th";
const FAQ_KEY: Record<SiteLang, FaqKey> = {
  "zh-TW": "zhTW",
  "zh-CN": "zhCN",
  en: "en",
  ja: "ja",
  ko: "ko",
  th: "th",
};

export interface HomeFaq {
  q: Record<FaqKey, string>;
  a: Record<FaqKey, string>;
}

/** The home page questions in one language (English for a language not listed). */
export function homeFaqs(lang: string): { q: string; a: string }[] {
  const key = FAQ_KEY[lang as SiteLang] ?? "en";
  return HOME_FAQS.map(f => ({ q: f.q[key], a: f.a[key] }));
}

export const HOME_FAQS: HomeFaq[] = [
  {
    q: {
      zhTW: "eSIM 係咩嚟？",
      zhCN: "什么是 eSIM？",
      en: "What is an eSIM?",
      ja: "eSIMとは何ですか？",
      ko: "eSIM이란 무엇인가요?",
      th: "eSIM คืออะไร?",
    },
    a: {
      zhTW: "eSIM（嵌入式 SIM）係內置於裝置的數碼 SIM 卡。你只需掃描 QR Code 即可即時啟用數據方案，無需換 SIM 卡。",
      zhCN: "eSIM（嵌入式 SIM）是内置于设备的数字 SIM 卡。你只需扫描二维码即可即时启用流量套餐，无需更换 SIM 卡。",
      en: "An eSIM (embedded SIM) is a digital SIM card built into your device. Instead of a physical SIM card, you scan a QR code to activate a data plan instantly — no SIM swap needed.",
      ja: "eSIM（組み込み型SIM）は、端末に内蔵されたデジタルSIMです。QRコードを読み取るだけでデータプランをすぐに利用でき、SIMカードの差し替えは不要です。",
      ko: "eSIM(내장형 SIM)은 기기에 내장된 디지털 SIM입니다. QR 코드를 스캔하면 데이터 요금제가 바로 개통되며, SIM 카드를 교체할 필요가 없습니다.",
      th: "eSIM (ซิมแบบฝังในเครื่อง) คือซิมการ์ดดิจิทัลที่อยู่ในอุปกรณ์ของคุณ เพียงสแกน QR Code ก็เปิดใช้งานแพ็กเกจข้อมูลได้ทันที ไม่ต้องเปลี่ยนซิมการ์ด",
    },
  },
  {
    q: {
      zhTW: "點樣啟用 eSIM？",
      zhCN: "如何启用 eSIM？",
      en: "How do I activate my eSIM?",
      ja: "eSIMはどうやって有効化しますか？",
      ko: "eSIM은 어떻게 개통하나요?",
      th: "เปิดใช้งาน eSIM อย่างไร?",
    },
    a: {
      zhTW: "購買後，你會收到一封包含 QR Code 的電郵。前往手機設定 > 流動數據 > 新增 eSIM，掃描 QR Code 即可即時啟用。",
      zhCN: "购买后，你会收到一封包含二维码的电子邮件。前往手机设置 > 蜂窝网络 > 添加 eSIM，扫描二维码即可即时启用。",
      en: "After purchase, you will receive a QR code by email. Go to your phone Settings > Mobile Data > Add eSIM, then scan the QR code. Your eSIM will be activated instantly.",
      ja: "ご購入後、QRコードがメールで届きます。スマートフォンの「設定」>「モバイル通信」>「eSIMを追加」を開き、QRコードを読み取るとすぐに有効化されます。",
      ko: "구매 후 QR 코드가 이메일로 전송됩니다. 휴대폰 설정 > 모바일 데이터 > eSIM 추가로 이동해 QR 코드를 스캔하면 바로 개통됩니다.",
      th: "หลังซื้อ คุณจะได้รับ QR Code ทางอีเมล ไปที่การตั้งค่าโทรศัพท์ > ข้อมูลมือถือ > เพิ่ม eSIM แล้วสแกน QR Code ก็เปิดใช้งานได้ทันที",
    },
  },
  {
    q: {
      zhTW: "哪些裝置支援 eSIM？",
      zhCN: "哪些设备支持 eSIM？",
      en: "Which devices support eSIM?",
      ja: "どの端末がeSIMに対応していますか？",
      ko: "어떤 기기가 eSIM을 지원하나요?",
      th: "อุปกรณ์ใดบ้างที่รองรับ eSIM?",
    },
    a: {
      zhTW: "大多數現代智能手機支援 eSIM，包括 iPhone XS 及以後型號、Samsung Galaxy S20 及以後、Google Pixel 3 及以後。",
      zhCN: "大多数现代智能手机支持 eSIM，包括 iPhone XS 及之后的机型、Samsung Galaxy S20 及之后、Google Pixel 3 及之后。",
      en: "Most modern smartphones support eSIM, including iPhone XS and later, Samsung Galaxy S20 and later, Google Pixel 3 and later, and many other Android devices.",
      ja: "最近のスマートフォンの多くがeSIMに対応しています。iPhone XS以降、Samsung Galaxy S20以降、Google Pixel 3以降などが含まれます。",
      ko: "대부분의 최신 스마트폰이 eSIM을 지원합니다. iPhone XS 이후 모델, Samsung Galaxy S20 이후, Google Pixel 3 이후 모델 등이 포함됩니다.",
      th: "สมาร์ตโฟนรุ่นใหม่ส่วนใหญ่รองรับ eSIM รวมถึง iPhone XS ขึ้นไป, Samsung Galaxy S20 ขึ้นไป และ Google Pixel 3 ขึ้นไป",
    },
  },
  {
    q: {
      zhTW: "SIM uncle 覆蓋幾多個國家？",
      zhCN: "SIM uncle 覆盖多少个国家？",
      en: "How many countries does SIM uncle cover?",
      ja: "SIM uncleは何か国に対応していますか？",
      ko: "SIM uncle은 몇 개국을 지원하나요?",
      th: "SIM uncle ครอบคลุมกี่ประเทศ?",
    },
    a: {
      zhTW: "SIM uncle 提供覆蓋全球 200+ 個國家及地區的 eSIM 方案，包括日本、韓國、歐洲、美國、泰國、新加坡、澳洲等。",
      zhCN: "SIM uncle 提供覆盖全球 200+ 个国家及地区的 eSIM 套餐，包括日本、韩国、欧洲、美国、泰国、新加坡、澳大利亚等。",
      en: "SIM uncle offers eSIM plans for 200+ countries and regions worldwide, including Japan, South Korea, Europe, USA, Thailand, Singapore, Australia, and more.",
      ja: "SIM uncleは、日本・韓国・ヨーロッパ・アメリカ・タイ・シンガポール・オーストラリアなど、世界200以上の国と地域に対応したeSIMプランを提供しています。",
      ko: "SIM uncle은 일본, 한국, 유럽, 미국, 태국, 싱가포르, 호주 등 전 세계 200개 이상의 국가와 지역에서 사용할 수 있는 eSIM 요금제를 제공합니다.",
      th: "SIM uncle มีแพ็กเกจ eSIM ครอบคลุมกว่า 200 ประเทศและภูมิภาคทั่วโลก รวมถึงญี่ปุ่น เกาหลีใต้ ยุโรป สหรัฐอเมริกา ไทย สิงคโปร์ และออสเตรเลีย",
    },
  },
  {
    q: {
      zhTW: "可以同時使用 eSIM 和本地 SIM 卡嗎？",
      zhCN: "可以同时使用 eSIM 和本地 SIM 卡吗？",
      en: "Can I use eSIM and my local SIM at the same time?",
      ja: "eSIMと手持ちのSIMカードは同時に使えますか？",
      ko: "eSIM과 기존 SIM 카드를 동시에 사용할 수 있나요?",
      th: "ใช้ eSIM พร้อมกับซิมการ์ดเดิมได้ไหม?",
    },
    a: {
      zhTW: "可以！大多數雙 SIM 裝置讓你同時使用本地 SIM 卡接聽電話和短訊，同時使用 eSIM 在海外上網。",
      zhCN: "可以！大多数双卡设备让你同时使用本地 SIM 卡接听电话和短信，同时使用 eSIM 在海外上网。",
      en: "Yes! Most dual-SIM devices let you use your local SIM for calls and SMS while using the eSIM for data abroad. This way you never miss calls from home.",
      ja: "はい。多くのデュアルSIM対応端末では、手持ちのSIMで通話やSMSを受けながら、海外ではeSIMでデータ通信を利用できます。",
      ko: "네! 대부분의 듀얼 SIM 기기에서는 기존 SIM으로 전화와 문자를 받으면서 해외에서는 eSIM으로 데이터를 사용할 수 있습니다.",
      th: "ได้! อุปกรณ์สองซิมส่วนใหญ่ให้คุณใช้ซิมเดิมรับสายและ SMS ไปพร้อมกับใช้ eSIM เล่นอินเทอร์เน็ตในต่างประเทศ",
    },
  },
];
