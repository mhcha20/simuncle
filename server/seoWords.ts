/**
 * Wording for the text the server writes into the HTML (server/seoContent.ts), in the
 * site's six languages. The Words interface makes a missing line in any language a
 * type error, so `pnpm check` catches it. To add a language: add it to SEO_LANGS and
 * HREFLANG, then fill in a block here.
 */
import { SITE } from "../shared/siteFacts";

export const SEO_LANGS = ["zh-TW", "zh-CN", "en", "ja", "ko", "th"] as const;
export type SeoLang = (typeof SEO_LANGS)[number];

/** Language codes as search engines expect them in hreflang and lang attributes. */
export const HREFLANG: Record<SeoLang, string> = {
  "zh-TW": "zh-Hant",
  "zh-CN": "zh-Hans",
  en: "en",
  ja: "ja",
  ko: "ko",
  th: "th",
};

export interface Words {
  /** This language's own name, for the links between versions */
  languageName: string;
  inLanguage: string;
  unlimited: string;
  days(n: number): string;
  /** Joins clauses in a sentence, and items in a list */
  sep: string;
  listSep: string;
  colon: string;
  faq: string;
  home: string;
  plans: string;
  blog: string;
  install: string;
  navHome: string;
  navPlans: string;
  navTrack: string;
  navAbout: string;
  navPrivacy: string;
  support: string;
  supportLangs: string;
  email: string;
  orgDescription: string;
  siteDescription: string;
  homeTitle: string;
  homeDescription: string;
  homeHeading: string;
  homeIntro: string;
  homeFacts: string[];
  popular: string;
  browseAll: string;
  from(n: number): string;
  fromSentence(n: number): string;
  catalogue: string;
  catalogueIntro: string;
  byDestination: string;
  plansAndPrices(dest: string): string;
  multiCountry: string;
  destEsim(dest: string): string;
  data(v: string): string;
  validity(n: number): string;
  coverage(v: string): string;
  andMore(n: number): string;
  price(n: number): string;
  delivery: string;
  summaryData(v: string): string;
  summaryValidity(n: number): string;
  summaryCoverage(v: string): string;
  summaryFallback: string;
  productDescription(name: string, summary: string): string;
  planFallback: string;
  blogHeading: string;
  blogIntro: string;
  author: string;
  published: string;
  updated: string;
  related: string;
  relatedLink(dest: string): string;
  installHeading: string;
  installName: string;
  installDescription: string;
  installSteps: { name: string; text: string }[];
  installDevices: string;
  aboutTitleTail: string;
}

const WA = SITE.whatsappDisplay;
const EMAIL = SITE.email;
const CO = SITE.legalName;
const YEAR = SITE.foundingDate;
const enDays = (n: number) => (n === 1 ? "1 day" : `${n} days`);

export const WORDS: Record<SeoLang, Words> = {
  "zh-TW": {
    languageName: "繁體中文",
    inLanguage: "zh-HK",
    unlimited: "無限數據",
    days: n => `${n} 天`,
    sep: "，",
    listSep: "、",
    colon: "：",
    faq: "常見問題",
    home: "首頁",
    plans: "eSIM 方案",
    blog: "旅遊資訊",
    install: "安裝教學",
    navHome: "SIM uncle 主頁",
    navPlans: "所有 eSIM 方案",
    navTrack: "查詢訂單",
    navAbout: "關於我們",
    navPrivacy: "私隱政策",
    support: "客戶服務 WhatsApp：",
    supportLangs: "（廣東話、普通話、英文）",
    email: "電郵：",
    orgDescription:
      "SIM uncle 提供全球 200+ 國家 eSIM 數據方案，無需換 SIM 卡，掃碼即用，港幣結算。",
    siteDescription: "全球 eSIM 即買即用，覆蓋 200+ 國家地區，無需換 SIM 卡。",
    homeTitle: "SIM uncle - 全球 eSIM 即買即用 | 覆蓋 200+ 國家地區",
    homeDescription:
      "購買全球 eSIM 數據方案，覆蓋 200+ 個國家及地區。無需換 SIM 卡，掃碼即用，支援 4G/5G 網絡，港幣結算，即時收到 QR Code。",
    homeHeading: "SIM uncle：全球 eSIM 即買即用",
    homeIntro: `SIM uncle（simuncle.com）是香港的旅遊 eSIM 網上商店，由 ${CO} 營運，${YEAR} 年成立，提供覆蓋 200+ 個國家及地區的 eSIM 數據方案。無需換 SIM 卡，掃描 QR Code 即可上網。`,
    homeFacts: [
      "付款後 QR Code 即時以電郵送達，無需等候寄件",
      "所有方案以港幣（HKD）結算",
      "支援 Visa、Mastercard、Apple Pay 及 Google Pay，付款由 Stripe 處理",
      "支援 4G/5G 網絡，設有單一國家、地區多國及全球方案",
      `客戶服務：WhatsApp ${WA}（廣東話、普通話、英文）或電郵 ${EMAIL}`,
    ],
    popular: "熱門目的地 eSIM",
    browseAll: "瀏覽所有 eSIM 方案",
    from: n => `由 HK$${n} 起`,
    fromSentence: n => `由 HK$${n} 起。`,
    catalogue: "eSIM 方案目錄",
    catalogueIntro:
      "瀏覽 SIM uncle 全球 eSIM 數據方案，涵蓋亞洲、歐洲、美洲、中東等 200+ 國家地區。可按地區、數據量、有效期篩選，即時購買即時啟用，港幣結算。",
    byDestination: "按目的地選擇",
    plansAndPrices: dest => `${dest} eSIM 方案及價錢（港幣）`,
    multiCountry: "（多國方案）",
    destEsim: dest => `${dest} eSIM`,
    data: v => `數據量：${v}`,
    validity: n => `有效期：${n} 天`,
    coverage: v => `覆蓋國家及地區：${v}`,
    andMore: n => ` 等 ${n} 個國家及地區`,
    price: n => `價錢：HK$${n}（港幣）`,
    delivery:
      "交付方式：付款後 QR Code 即時以電郵送達，掃碼啟用，無需換 SIM 卡",
    summaryData: v => `數據 ${v}`,
    summaryValidity: n => `有效期 ${n} 天`,
    summaryCoverage: v => `覆蓋 ${v}`,
    summaryFallback: "SIM uncle eSIM 數據方案",
    productDescription: (name, summary) =>
      `${name}：${summary}。港幣結算，QR Code 即時以電郵送達，無需換 SIM 卡。`,
    planFallback: "eSIM 方案",
    blogHeading: "旅遊 eSIM 資訊",
    blogIntro:
      "SIM uncle 旅遊資訊中心：eSIM 使用教學、各國網絡攻略及旅遊貼士。",
    author: "作者：SIM uncle",
    published: "發佈：",
    updated: "更新：",
    related: "相關 eSIM 方案",
    relatedLink: dest => `${dest} eSIM 方案及價錢`,
    installHeading: "如何安裝 eSIM（iPhone 及 Android）",
    installName: "如何安裝 eSIM",
    installDescription:
      "詳細步驟教你如何在 iPhone 及 Android 手機安裝 eSIM：購買方案、以電郵收取 QR Code、在設定中新增 eSIM 並掃描。",
    installSteps: [
      {
        name: "購買方案",
        text: "在 simuncle.com 選擇目的地及方案並完成付款。",
      },
      { name: "收取 QR Code", text: "付款後，包含 QR Code 的電郵會即時送達。" },
      { name: "新增 eSIM", text: "前往手機設定 > 流動數據 > 新增 eSIM。" },
      {
        name: "掃描 QR Code",
        text: "掃描電郵內的 QR Code，按指示完成設定即可啟用。",
      },
    ],
    installDevices:
      "大多數現代智能手機支援 eSIM，包括 iPhone XS 及以後型號、Samsung Galaxy S20 及以後、Google Pixel 3 及以後。",
    aboutTitleTail: "香港旅遊 eSIM 網上商店",
  },

  "zh-CN": {
    languageName: "简体中文",
    inLanguage: "zh-CN",
    unlimited: "无限流量",
    days: n => `${n} 天`,
    sep: "，",
    listSep: "、",
    colon: "：",
    faq: "常见问题",
    home: "首页",
    plans: "eSIM 套餐",
    blog: "旅游资讯",
    install: "安装教程",
    navHome: "SIM uncle 首页",
    navPlans: "所有 eSIM 套餐",
    navTrack: "查询订单",
    navAbout: "关于我们",
    navPrivacy: "隐私政策",
    support: "客户服务 WhatsApp：",
    supportLangs: "（粤语、普通话、英文）",
    email: "电子邮件：",
    orgDescription:
      "SIM uncle 提供全球 200+ 国家 eSIM 流量套餐，无需更换 SIM 卡，扫码即用，港币结算。",
    siteDescription:
      "全球 eSIM 即买即用，覆盖 200+ 国家地区，无需更换 SIM 卡。",
    homeTitle: "SIM uncle - 全球 eSIM 即买即用 | 覆盖 200+ 国家地区",
    homeDescription:
      "购买全球 eSIM 流量套餐，覆盖 200+ 个国家及地区。无需更换 SIM 卡，扫码即用，支持 4G/5G 网络，港币结算，即时收到二维码。",
    homeHeading: "SIM uncle：全球 eSIM 即买即用",
    homeIntro: `SIM uncle（simuncle.com）是香港的旅游 eSIM 网上商店，由 ${CO} 运营，${YEAR} 年成立，提供覆盖 200+ 个国家及地区的 eSIM 流量套餐。无需更换 SIM 卡，扫描二维码即可上网。`,
    homeFacts: [
      "付款后二维码即时通过电子邮件送达，无需等待邮寄",
      "所有套餐以港币（HKD）结算",
      "支持 Visa、Mastercard、Apple Pay 及 Google Pay，付款由 Stripe 处理",
      "支持 4G/5G 网络，设有单一国家、地区多国及全球套餐",
      `客户服务：WhatsApp ${WA}（粤语、普通话、英文）或电子邮件 ${EMAIL}`,
    ],
    popular: "热门目的地 eSIM",
    browseAll: "浏览所有 eSIM 套餐",
    from: n => `HK$${n} 起`,
    fromSentence: n => `HK$${n} 起。`,
    catalogue: "eSIM 套餐目录",
    catalogueIntro:
      "浏览 SIM uncle 全球 eSIM 流量套餐，涵盖亚洲、欧洲、美洲、中东等 200+ 国家地区。可按地区、流量、有效期筛选，即时购买即时启用，港币结算。",
    byDestination: "按目的地选择",
    plansAndPrices: dest => `${dest} eSIM 套餐及价格（港币）`,
    multiCountry: "（多国套餐）",
    destEsim: dest => `${dest} eSIM`,
    data: v => `流量：${v}`,
    validity: n => `有效期：${n} 天`,
    coverage: v => `覆盖国家及地区：${v}`,
    andMore: n => ` 等 ${n} 个国家及地区`,
    price: n => `价格：HK$${n}（港币）`,
    delivery:
      "交付方式：付款后二维码即时通过电子邮件送达，扫码启用，无需更换 SIM 卡",
    summaryData: v => `流量 ${v}`,
    summaryValidity: n => `有效期 ${n} 天`,
    summaryCoverage: v => `覆盖 ${v}`,
    summaryFallback: "SIM uncle eSIM 流量套餐",
    productDescription: (name, summary) =>
      `${name}：${summary}。港币结算，二维码即时通过电子邮件送达，无需更换 SIM 卡。`,
    planFallback: "eSIM 套餐",
    blogHeading: "旅游 eSIM 资讯",
    blogIntro:
      "SIM uncle 旅游资讯中心：eSIM 使用教程、各国网络攻略及旅游贴士。",
    author: "作者：SIM uncle",
    published: "发布：",
    updated: "更新：",
    related: "相关 eSIM 套餐",
    relatedLink: dest => `${dest} eSIM 套餐及价格`,
    installHeading: "如何安装 eSIM（iPhone 及 Android）",
    installName: "如何安装 eSIM",
    installDescription:
      "详细步骤教你如何在 iPhone 及 Android 手机安装 eSIM：购买套餐、通过电子邮件收取二维码、在设置中添加 eSIM 并扫描。",
    installSteps: [
      {
        name: "购买套餐",
        text: "在 simuncle.com 选择目的地及套餐并完成付款。",
      },
      { name: "收取二维码", text: "付款后，包含二维码的电子邮件会即时送达。" },
      { name: "添加 eSIM", text: "前往手机设置 > 蜂窝网络 > 添加 eSIM。" },
      {
        name: "扫描二维码",
        text: "扫描邮件内的二维码，按提示完成设置即可启用。",
      },
    ],
    installDevices:
      "大多数现代智能手机支持 eSIM，包括 iPhone XS 及之后的机型、Samsung Galaxy S20 及之后、Google Pixel 3 及之后。",
    aboutTitleTail: "香港旅游 eSIM 网上商店",
  },

  en: {
    languageName: "English",
    inLanguage: "en",
    unlimited: "Unlimited data",
    days: enDays,
    sep: ", ",
    listSep: ", ",
    colon: ": ",
    faq: "Frequently asked questions",
    home: "Home",
    plans: "eSIM plans",
    blog: "Travel tips",
    install: "How to install",
    navHome: "SIM uncle home",
    navPlans: "All eSIM plans",
    navTrack: "Track an order",
    navAbout: "About us",
    navPrivacy: "Privacy policy",
    support: "Customer service on WhatsApp: ",
    supportLangs: " (Cantonese, Mandarin, English)",
    email: "Email: ",
    orgDescription:
      "SIM uncle sells eSIM data plans for 200+ countries and regions. No SIM swap, QR code activation, priced in Hong Kong dollars.",
    siteDescription:
      "Travel eSIMs for 200+ countries and regions, delivered instantly by QR code.",
    homeTitle: "SIM uncle - Travel eSIM for 200+ Countries | HKD Pricing",
    homeDescription:
      "Buy travel eSIMs for 200+ countries and regions. No SIM swap: scan a QR code and connect. 4G/5G, priced in HKD, QR code emailed instantly.",
    homeHeading: "SIM uncle: travel eSIMs, ready instantly",
    homeIntro: `SIM uncle (simuncle.com) is a Hong Kong online shop for travel eSIMs, run by ${CO} and founded in ${YEAR}. It sells eSIM data plans for 200+ countries and regions. No SIM card swap is needed: scan a QR code and you are online.`,
    homeFacts: [
      "The QR code is emailed straight after payment, with nothing to wait for in the post",
      "All plans are priced in Hong Kong dollars (HKD)",
      "Visa, Mastercard, Apple Pay and Google Pay are accepted; payments are processed by Stripe",
      "4G/5G networks, with single-country, regional and global plans",
      `Customer service: WhatsApp ${WA} (Cantonese, Mandarin, English) or email ${EMAIL}`,
    ],
    popular: "Popular destinations",
    browseAll: "Browse all eSIM plans",
    from: n => `from HK$${n}`,
    fromSentence: n => `From HK$${n}.`,
    catalogue: "eSIM plan catalogue",
    catalogueIntro:
      "Browse SIM uncle's eSIM data plans for 200+ countries and regions across Asia, Europe, the Americas and the Middle East. Filter by region, data size and validity. Buy and activate instantly, priced in Hong Kong dollars.",
    byDestination: "Choose by destination",
    plansAndPrices: dest => `${dest} eSIM plans and prices (HKD)`,
    multiCountry: " (multi-country plan)",
    destEsim: dest => `${dest} eSIM`,
    data: v => `Data: ${v}`,
    validity: n => `Validity: ${enDays(n)}`,
    coverage: v => `Countries and regions covered: ${v}`,
    andMore: n => ` and more (${n} countries and regions in all)`,
    price: n => `Price: HK$${n} (Hong Kong dollars)`,
    delivery:
      "Delivery: the QR code is emailed straight after payment; scan it to activate, with no SIM card swap",
    summaryData: v => `${v} data`,
    summaryValidity: n => `valid for ${enDays(n)}`,
    summaryCoverage: v => `covers ${v}`,
    summaryFallback: "SIM uncle eSIM data plan",
    productDescription: (name, summary) =>
      `${name}: ${summary}. Priced in HKD, QR code emailed instantly, no SIM swap.`,
    planFallback: "eSIM plan",
    blogHeading: "Travel eSIM tips",
    blogIntro:
      "SIM uncle's travel tips: eSIM guides, network advice by country and travel know-how.",
    author: "By SIM uncle",
    published: "Published: ",
    updated: "Updated: ",
    related: "Related eSIM plans",
    relatedLink: dest => `${dest} eSIM plans and prices`,
    installHeading: "How to install an eSIM (iPhone and Android)",
    installName: "How to install an eSIM",
    installDescription:
      "Step-by-step guide to installing an eSIM on iPhone and Android: buy a plan, get the QR code by email, add an eSIM in settings and scan.",
    installSteps: [
      {
        name: "Buy a plan",
        text: "Choose a destination and plan on simuncle.com and pay.",
      },
      {
        name: "Get the QR code",
        text: "An email with the QR code arrives straight after payment.",
      },
      {
        name: "Add an eSIM",
        text: "On your phone, go to Settings > Mobile Data > Add eSIM.",
      },
      {
        name: "Scan the QR code",
        text: "Scan the QR code from the email and follow the steps to activate.",
      },
    ],
    installDevices:
      "Most modern smartphones support eSIM, including iPhone XS and later, Samsung Galaxy S20 and later, and Google Pixel 3 and later.",
    aboutTitleTail: "Hong Kong Travel eSIM Shop",
  },

  ja: {
    languageName: "日本語",
    inLanguage: "ja",
    unlimited: "データ無制限",
    days: n => `${n}日間`,
    sep: "、",
    listSep: "、",
    colon: "：",
    faq: "よくある質問",
    home: "ホーム",
    plans: "eSIMプラン",
    blog: "旅行情報",
    install: "インストール方法",
    navHome: "SIM uncle ホーム",
    navPlans: "すべてのeSIMプラン",
    navTrack: "注文を確認",
    navAbout: "当店について",
    navPrivacy: "プライバシーポリシー",
    support: "カスタマーサービス（WhatsApp）：",
    supportLangs: "（広東語・中国語・英語）",
    email: "メール：",
    orgDescription:
      "SIM uncleは世界200以上の国と地域に対応したeSIMデータプランを販売しています。SIMカードの差し替え不要、QRコードで開通、香港ドル建てです。",
    siteDescription:
      "世界200以上の国と地域で使える旅行用eSIM。QRコードですぐに届きます。",
    homeTitle: "SIM uncle - 旅行用eSIM | 200以上の国・地域に対応",
    homeDescription:
      "200以上の国と地域に対応した旅行用eSIMを購入。SIMカード交換不要、QRコードを読み取るだけで接続。4G/5G対応、香港ドル建て、QRコードはすぐにメールで届きます。",
    homeHeading: "SIM uncle：すぐに使える旅行用eSIM",
    homeIntro: `SIM uncle（simuncle.com）は、${CO} が運営する香港の旅行用eSIMオンラインショップです。${YEAR}年に設立され、世界200以上の国と地域に対応したeSIMデータプランを販売しています。SIMカードの差し替えは不要で、QRコードを読み取るだけで通信を始められます。`,
    homeFacts: [
      "お支払い後、QRコードがすぐにメールで届きます。配送を待つ必要はありません",
      "すべてのプランは香港ドル（HKD）建てです",
      "Visa、Mastercard、Apple Pay、Google Payに対応。決済はStripeが処理します",
      "4G/5Gに対応し、1か国用・地域用・グローバルのプランがあります",
      `カスタマーサービス：WhatsApp ${WA}（広東語・中国語・英語）またはメール ${EMAIL}`,
    ],
    popular: "人気の渡航先",
    browseAll: "すべてのeSIMプランを見る",
    from: n => `HK$${n}から`,
    fromSentence: n => `HK$${n}から。`,
    catalogue: "eSIMプラン一覧",
    catalogueIntro:
      "アジア、ヨーロッパ、南北アメリカ、中東など、世界200以上の国と地域に対応したSIM uncleのeSIMデータプランを掲載しています。地域・データ量・有効期間で絞り込めます。購入後すぐに開通でき、香港ドル建てです。",
    byDestination: "渡航先から選ぶ",
    plansAndPrices: dest => `${dest} eSIMのプランと料金（香港ドル）`,
    multiCountry: "（複数国対応プラン）",
    destEsim: dest => `${dest} eSIM`,
    data: v => `データ量：${v}`,
    validity: n => `有効期間：${n}日間`,
    coverage: v => `対応国・地域：${v}`,
    andMore: n => ` など${n}の国と地域`,
    price: n => `料金：HK$${n}（香港ドル）`,
    delivery:
      "お届け方法：お支払い後、QRコードがすぐにメールで届きます。読み取るだけで開通でき、SIMカードの差し替えは不要です",
    summaryData: v => `データ量 ${v}`,
    summaryValidity: n => `有効期間 ${n}日間`,
    summaryCoverage: v => `対応 ${v}`,
    summaryFallback: "SIM uncle eSIMデータプラン",
    productDescription: (name, summary) =>
      `${name}：${summary}。香港ドル建て、QRコードはすぐにメールで届き、SIMカードの差し替えは不要です。`,
    planFallback: "eSIMプラン",
    blogHeading: "旅行とeSIMの情報",
    blogIntro:
      "SIM uncleの旅行情報：eSIMの使い方、国別の通信事情、旅行のヒント。",
    author: "執筆：SIM uncle",
    published: "公開：",
    updated: "更新：",
    related: "関連するeSIMプラン",
    relatedLink: dest => `${dest} eSIMのプランと料金`,
    installHeading: "eSIMのインストール方法（iPhone・Android）",
    installName: "eSIMのインストール方法",
    installDescription:
      "iPhoneとAndroidでeSIMをインストールする手順：プランを購入し、メールでQRコードを受け取り、設定でeSIMを追加して読み取ります。",
    installSteps: [
      {
        name: "プランを購入",
        text: "simuncle.comで渡航先とプランを選び、お支払いを完了します。",
      },
      {
        name: "QRコードを受け取る",
        text: "お支払い後、QRコードが記載されたメールがすぐに届きます。",
      },
      {
        name: "eSIMを追加",
        text: "スマートフォンの「設定」>「モバイル通信」>「eSIMを追加」を開きます。",
      },
      {
        name: "QRコードを読み取る",
        text: "メールのQRコードを読み取り、案内に従って設定すると開通します。",
      },
    ],
    installDevices:
      "最近のスマートフォンの多くがeSIMに対応しています。iPhone XS以降、Samsung Galaxy S20以降、Google Pixel 3以降などが含まれます。",
    aboutTitleTail: "香港の旅行用eSIMショップ",
  },

  ko: {
    languageName: "한국어",
    inLanguage: "ko",
    unlimited: "데이터 무제한",
    days: n => `${n}일`,
    sep: ", ",
    listSep: ", ",
    colon: ": ",
    faq: "자주 묻는 질문",
    home: "홈",
    plans: "eSIM 요금제",
    blog: "여행 정보",
    install: "설치 방법",
    navHome: "SIM uncle 홈",
    navPlans: "전체 eSIM 요금제",
    navTrack: "주문 조회",
    navAbout: "소개",
    navPrivacy: "개인정보 처리방침",
    support: "고객 서비스 WhatsApp: ",
    supportLangs: " (광둥어, 중국어, 영어)",
    email: "이메일: ",
    orgDescription:
      "SIM uncle은 전 세계 200개 이상의 국가와 지역에서 사용할 수 있는 eSIM 데이터 요금제를 판매합니다. SIM 교체 없이 QR 코드로 개통하며, 홍콩 달러로 결제합니다.",
    siteDescription:
      "200개 이상의 국가와 지역에서 쓰는 여행용 eSIM. QR 코드로 바로 받아 보세요.",
    homeTitle: "SIM uncle - 여행용 eSIM | 200개국 이상 지원",
    homeDescription:
      "200개 이상의 국가와 지역을 지원하는 여행용 eSIM을 구매하세요. SIM 교체 없이 QR 코드를 스캔하면 바로 연결됩니다. 4G/5G 지원, 홍콩 달러 결제, QR 코드 즉시 이메일 전송.",
    homeHeading: "SIM uncle: 바로 쓰는 여행용 eSIM",
    homeIntro: `SIM uncle(simuncle.com)은 ${CO}이 운영하는 홍콩의 여행용 eSIM 온라인 스토어입니다. ${YEAR}년에 설립되어 전 세계 200개 이상의 국가와 지역에서 사용할 수 있는 eSIM 데이터 요금제를 판매합니다. SIM 카드를 교체할 필요 없이 QR 코드를 스캔하면 바로 인터넷을 사용할 수 있습니다.`,
    homeFacts: [
      "결제 후 QR 코드가 바로 이메일로 전송되며, 배송을 기다릴 필요가 없습니다",
      "모든 요금제는 홍콩 달러(HKD)로 결제됩니다",
      "Visa, Mastercard, Apple Pay, Google Pay를 지원하며 결제는 Stripe에서 처리합니다",
      "4G/5G를 지원하며 단일 국가, 지역, 글로벌 요금제가 있습니다",
      `고객 서비스: WhatsApp ${WA} (광둥어, 중국어, 영어) 또는 이메일 ${EMAIL}`,
    ],
    popular: "인기 여행지",
    browseAll: "전체 eSIM 요금제 보기",
    from: n => `HK$${n}부터`,
    fromSentence: n => `HK$${n}부터.`,
    catalogue: "eSIM 요금제 목록",
    catalogueIntro:
      "아시아, 유럽, 아메리카, 중동 등 전 세계 200개 이상의 국가와 지역에서 사용할 수 있는 SIM uncle의 eSIM 데이터 요금제를 살펴보세요. 지역, 데이터 용량, 유효기간으로 필터링할 수 있으며, 구매 즉시 개통되고 홍콩 달러로 결제합니다.",
    byDestination: "여행지로 선택",
    plansAndPrices: dest => `${dest} eSIM 요금제 및 가격 (홍콩 달러)`,
    multiCountry: " (다국가 요금제)",
    destEsim: dest => `${dest} eSIM`,
    data: v => `데이터: ${v}`,
    validity: n => `유효기간: ${n}일`,
    coverage: v => `지원 국가 및 지역: ${v}`,
    andMore: n => ` 등 ${n}개 국가 및 지역`,
    price: n => `가격: HK$${n} (홍콩 달러)`,
    delivery:
      "전달 방식: 결제 후 QR 코드가 바로 이메일로 전송되며, 스캔하면 개통됩니다. SIM 카드 교체가 필요 없습니다",
    summaryData: v => `데이터 ${v}`,
    summaryValidity: n => `유효기간 ${n}일`,
    summaryCoverage: v => `지원 ${v}`,
    summaryFallback: "SIM uncle eSIM 데이터 요금제",
    productDescription: (name, summary) =>
      `${name}: ${summary}. 홍콩 달러 결제, QR 코드 즉시 이메일 전송, SIM 교체 불필요.`,
    planFallback: "eSIM 요금제",
    blogHeading: "여행 eSIM 정보",
    blogIntro: "SIM uncle 여행 정보: eSIM 사용법, 국가별 통신 안내, 여행 팁.",
    author: "글: SIM uncle",
    published: "게시: ",
    updated: "수정: ",
    related: "관련 eSIM 요금제",
    relatedLink: dest => `${dest} eSIM 요금제 및 가격`,
    installHeading: "eSIM 설치 방법 (iPhone 및 Android)",
    installName: "eSIM 설치 방법",
    installDescription:
      "iPhone과 Android에서 eSIM을 설치하는 단계별 안내: 요금제를 구매하고, 이메일로 QR 코드를 받고, 설정에서 eSIM을 추가해 스캔합니다.",
    installSteps: [
      {
        name: "요금제 구매",
        text: "simuncle.com에서 여행지와 요금제를 선택하고 결제합니다.",
      },
      {
        name: "QR 코드 받기",
        text: "결제 후 QR 코드가 담긴 이메일이 바로 도착합니다.",
      },
      {
        name: "eSIM 추가",
        text: "휴대폰 설정 > 모바일 데이터 > eSIM 추가로 이동합니다.",
      },
      {
        name: "QR 코드 스캔",
        text: "이메일의 QR 코드를 스캔하고 안내에 따라 설정하면 개통됩니다.",
      },
    ],
    installDevices:
      "대부분의 최신 스마트폰이 eSIM을 지원합니다. iPhone XS 이후 모델, Samsung Galaxy S20 이후, Google Pixel 3 이후 모델 등이 포함됩니다.",
    aboutTitleTail: "홍콩 여행용 eSIM 스토어",
  },

  th: {
    languageName: "ไทย",
    inLanguage: "th",
    unlimited: "ข้อมูลไม่จำกัด",
    days: n => `${n} วัน`,
    sep: " ",
    listSep: ", ",
    colon: ": ",
    faq: "คำถามที่พบบ่อย",
    home: "หน้าแรก",
    plans: "แพ็กเกจ eSIM",
    blog: "ข้อมูลท่องเที่ยว",
    install: "วิธีติดตั้ง",
    navHome: "หน้าแรก SIM uncle",
    navPlans: "แพ็กเกจ eSIM ทั้งหมด",
    navTrack: "ตรวจสอบคำสั่งซื้อ",
    navAbout: "เกี่ยวกับเรา",
    navPrivacy: "นโยบายความเป็นส่วนตัว",
    support: "บริการลูกค้าทาง WhatsApp: ",
    supportLangs: " (กวางตุ้ง จีนกลาง อังกฤษ)",
    email: "อีเมล: ",
    orgDescription:
      "SIM uncle จำหน่ายแพ็กเกจข้อมูล eSIM ครอบคลุมกว่า 200 ประเทศและภูมิภาค ไม่ต้องเปลี่ยนซิม เปิดใช้งานด้วย QR Code คิดราคาเป็นดอลลาร์ฮ่องกง",
    siteDescription:
      "eSIM ท่องเที่ยวสำหรับกว่า 200 ประเทศและภูมิภาค รับ QR Code ได้ทันที",
    homeTitle: "SIM uncle - eSIM ท่องเที่ยว | รองรับกว่า 200 ประเทศ",
    homeDescription:
      "ซื้อ eSIM ท่องเที่ยวสำหรับกว่า 200 ประเทศและภูมิภาค ไม่ต้องเปลี่ยนซิม สแกน QR Code แล้วเชื่อมต่อได้ทันที รองรับ 4G/5G คิดราคาเป็น HKD รับ QR Code ทางอีเมลทันที",
    homeHeading: "SIM uncle: eSIM ท่องเที่ยว พร้อมใช้ทันที",
    homeIntro: `SIM uncle (simuncle.com) เป็นร้านค้าออนไลน์ eSIM สำหรับท่องเที่ยวในฮ่องกง ดำเนินการโดย ${CO} ก่อตั้งในปี ${YEAR} จำหน่ายแพ็กเกจข้อมูล eSIM ครอบคลุมกว่า 200 ประเทศและภูมิภาค ไม่ต้องเปลี่ยนซิมการ์ด เพียงสแกน QR Code ก็ใช้อินเทอร์เน็ตได้`,
    homeFacts: [
      "หลังชำระเงิน QR Code จะส่งถึงอีเมลทันที ไม่ต้องรอการจัดส่ง",
      "ทุกแพ็กเกจคิดราคาเป็นดอลลาร์ฮ่องกง (HKD)",
      "รองรับ Visa, Mastercard, Apple Pay และ Google Pay การชำระเงินดำเนินการโดย Stripe",
      "รองรับ 4G/5G มีแพ็กเกจแบบประเทศเดียว แบบภูมิภาค และแบบทั่วโลก",
      `บริการลูกค้า: WhatsApp ${WA} (กวางตุ้ง จีนกลาง อังกฤษ) หรืออีเมล ${EMAIL}`,
    ],
    popular: "ปลายทางยอดนิยม",
    browseAll: "ดูแพ็กเกจ eSIM ทั้งหมด",
    from: n => `เริ่มต้น HK$${n}`,
    fromSentence: n => `เริ่มต้น HK$${n}`,
    catalogue: "รายการแพ็กเกจ eSIM",
    catalogueIntro:
      "เลือกดูแพ็กเกจข้อมูล eSIM ของ SIM uncle สำหรับกว่า 200 ประเทศและภูมิภาคในเอเชีย ยุโรป อเมริกา และตะวันออกกลาง กรองตามภูมิภาค ปริมาณข้อมูล และระยะเวลาใช้งาน ซื้อแล้วเปิดใช้งานได้ทันที คิดราคาเป็นดอลลาร์ฮ่องกง",
    byDestination: "เลือกตามปลายทาง",
    plansAndPrices: dest => `แพ็กเกจและราคา eSIM ${dest} (ดอลลาร์ฮ่องกง)`,
    multiCountry: " (แพ็กเกจหลายประเทศ)",
    destEsim: dest => `eSIM ${dest}`,
    data: v => `ปริมาณข้อมูล: ${v}`,
    validity: n => `ระยะเวลาใช้งาน: ${n} วัน`,
    coverage: v => `ประเทศและภูมิภาคที่ครอบคลุม: ${v}`,
    andMore: n => ` และอื่น ๆ รวม ${n} ประเทศและภูมิภาค`,
    price: n => `ราคา: HK$${n} (ดอลลาร์ฮ่องกง)`,
    delivery:
      "การจัดส่ง: หลังชำระเงิน QR Code จะส่งถึงอีเมลทันที สแกนเพื่อเปิดใช้งาน ไม่ต้องเปลี่ยนซิมการ์ด",
    summaryData: v => `ข้อมูล ${v}`,
    summaryValidity: n => `ใช้งานได้ ${n} วัน`,
    summaryCoverage: v => `ครอบคลุม ${v}`,
    summaryFallback: "แพ็กเกจข้อมูล eSIM ของ SIM uncle",
    productDescription: (name, summary) =>
      `${name}: ${summary} คิดราคาเป็น HKD รับ QR Code ทางอีเมลทันที ไม่ต้องเปลี่ยนซิม`,
    planFallback: "แพ็กเกจ eSIM",
    blogHeading: "ข้อมูล eSIM สำหรับท่องเที่ยว",
    blogIntro:
      "ข้อมูลท่องเที่ยวจาก SIM uncle: วิธีใช้ eSIM คำแนะนำเครือข่ายแต่ละประเทศ และเคล็ดลับการเดินทาง",
    author: "โดย SIM uncle",
    published: "เผยแพร่: ",
    updated: "อัปเดต: ",
    related: "แพ็กเกจ eSIM ที่เกี่ยวข้อง",
    relatedLink: dest => `แพ็กเกจและราคา eSIM ${dest}`,
    installHeading: "วิธีติดตั้ง eSIM (iPhone และ Android)",
    installName: "วิธีติดตั้ง eSIM",
    installDescription:
      "ขั้นตอนการติดตั้ง eSIM บน iPhone และ Android: ซื้อแพ็กเกจ รับ QR Code ทางอีเมล เพิ่ม eSIM ในการตั้งค่า แล้วสแกน",
    installSteps: [
      {
        name: "ซื้อแพ็กเกจ",
        text: "เลือกปลายทางและแพ็กเกจที่ simuncle.com แล้วชำระเงิน",
      },
      {
        name: "รับ QR Code",
        text: "หลังชำระเงิน อีเมลที่มี QR Code จะส่งถึงคุณทันที",
      },
      {
        name: "เพิ่ม eSIM",
        text: "ไปที่การตั้งค่าโทรศัพท์ > ข้อมูลมือถือ > เพิ่ม eSIM",
      },
      {
        name: "สแกน QR Code",
        text: "สแกน QR Code ในอีเมลแล้วทำตามขั้นตอนเพื่อเปิดใช้งาน",
      },
    ],
    installDevices:
      "สมาร์ตโฟนรุ่นใหม่ส่วนใหญ่รองรับ eSIM รวมถึง iPhone XS ขึ้นไป, Samsung Galaxy S20 ขึ้นไป และ Google Pixel 3 ขึ้นไป",
    aboutTitleTail: "ร้าน eSIM ท่องเที่ยวในฮ่องกง",
  },
};
