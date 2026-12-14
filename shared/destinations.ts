/**
 * Destination landing pages (/esim/:slug): names, descriptions, highlights and FAQs.
 * Shared by the page (client/src/pages/DestinationPage.tsx) and by the server,
 * which writes the same text into the HTML it sends (server/seoContent.ts) so that
 * crawlers that do not run JavaScript can read it.
 */
export interface DestinationConfig {
  slug: string;
  countryCode?: string;
  region?: string;
  searchQuery?: string;
  names: Record<string, string>;
  descriptions: Record<string, string>;
  keywords: Record<string, string[]>;
  emoji: string;
  highlights: Record<string, string[]>;
  faqs: Record<string, { q: string; a: string }[]>;
}

export const DESTINATIONS: DestinationConfig[] = [
  {
    slug: "japan",
    searchQuery: "Japan",
    names: {
      "zh-TW": "日本 eSIM 推薦 2026",
      "zh-CN": "日本 eSIM 推荐 2026",
      en: "Best eSIM for Japan 2026",
      ja: "日本eSIM おすすめ 2026",
      ko: "일본 eSIM 추천 2026",
      th: "eSIM ญี่ปุ่น แนะนำ 2026",
    },
    descriptions: {
      "zh-TW": "前往日本旅遊？選購 SIM uncle 日本 eSIM，即買即用，支援 4G/5G 網絡，無需換 SIM 卡。多款日本 eSIM 方案比較，按天數和數據量篩選，找到最適合你的日本上網卡。",
      "zh-CN": "前往日本旅游？选购 SIM uncle 日本 eSIM，即买即用，支持 4G/5G 网络，无需换 SIM 卡。多款日本 eSIM 方案比较，按天数和流量筛选，找到最适合你的日本上网卡。",
      en: "Traveling to Japan? Buy a Japan eSIM from SIM uncle — instant activation, 4G/5G coverage, no SIM swap needed. Compare Japan eSIM plans by data and duration to find the best deal.",
      ja: "日本旅行にeSIMを。SIM uncleの日本eSIMは即時開通、4G/5G対応、SIMカード交換不要。データ量・日数で比較して最適なプランを見つけよう。",
      ko: "일본 여행에 eSIM을. SIM uncle 일본 eSIM은 즉시 개통, 4G/5G 지원, SIM 교체 불필요. 데이터와 기간으로 비교해 최적의 요금제를 찾아보세요.",
      th: "เดินทางไปญี่ปุ่น? ซื้อ eSIM ญี่ปุ่นจาก SIM uncle — เปิดใช้งานทันที รองรับ 4G/5G ไม่ต้องเปลี่ยนซิม เปรียบเทียบแผน eSIM ญี่ปุ่นตามข้อมูลและระยะเวลา",
    },
    keywords: {
      "zh-TW": ["日本 eSIM", "日本上網卡", "日本旅遊 eSIM", "日本 eSIM 推薦", "日本 SIM 卡"],
      "zh-CN": ["日本 eSIM", "日本上网卡", "日本旅游 eSIM", "日本 eSIM 推荐"],
      en: ["Japan eSIM", "best eSIM for Japan", "Japan travel eSIM", "Japan data SIM", "eSIM Japan 2026"],
      ja: ["日本eSIM", "日本 eSIM おすすめ", "日本旅行 eSIM", "日本 データSIM"],
      ko: ["일본 eSIM", "일본 eSIM 추천", "일본 여행 eSIM"],
      th: ["eSIM ญี่ปุ่น", "ซิมญี่ปุ่น", "eSIM ท่องเที่ยวญี่ปุ่น"],
    },
    emoji: "🇯🇵",
    highlights: {
      "zh-TW": ["覆蓋全日本 4G/5G 網絡", "即時激活，掃碼即用", "無需換 SIM 卡", "多款天數及數據量選擇"],
      en: ["Full Japan 4G/5G coverage", "Instant activation via QR code", "No SIM swap needed", "Multiple data & duration options"],
      ja: ["日本全国4G/5G対応", "QRコードで即時開通", "SIM交換不要", "データ量・日数が選べる"],
      ko: ["일본 전국 4G/5G 지원", "QR코드로 즉시 개통", "SIM 교체 불필요", "다양한 데이터·기간 선택"],
      th: ["ครอบคลุม 4G/5G ทั่วญี่ปุ่น", "เปิดใช้งานทันทีผ่าน QR Code", "ไม่ต้องเปลี่ยนซิม", "เลือกข้อมูลและระยะเวลาได้หลากหลาย"],
      "zh-CN": ["覆盖全日本 4G/5G 网络", "即时激活，扫码即用", "无需换 SIM 卡", "多款天数及流量选择"],
    },
    faqs: {
      "zh-TW": [
        { q: "日本 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達日本後掃描 QR Code 即可激活，全程不需換 SIM 卡。" },
        { q: "日本 eSIM 支援哪些網絡？", a: "我們的日本 eSIM 方案支援 NTT Docomo、SoftBank 或 KDDI 網絡，覆蓋全日本 4G/5G 訊號。" },
        { q: "日本 eSIM 可以打電話嗎？", a: "大部分 eSIM 方案只提供數據，如需通話功能請選擇含通話的方案或使用 WhatsApp/LINE 等 VoIP 應用。" },
        { q: "我的手機支援 eSIM 嗎？", a: "大部分 2018 年後推出的 iPhone（XS 或以上）及 Samsung Galaxy S20 以上均支援 eSIM。請在設定中確認你的手機是否支援 eSIM。" },
      ],
      en: [
        { q: "How do I activate my Japan eSIM?", a: "After purchase, you'll receive a QR code instantly. Scan it when you arrive in Japan to activate — no SIM swap needed." },
        { q: "Which networks does Japan eSIM support?", a: "Our Japan eSIM plans run on NTT Docomo, SoftBank, or KDDI networks with nationwide 4G/5G coverage." },
        { q: "Can I make calls with Japan eSIM?", a: "Most plans are data-only. For calls, choose a plan that includes voice, or use VoIP apps like WhatsApp or LINE." },
        { q: "Is my phone compatible with eSIM?", a: "Most iPhones from XS (2018) onwards and Samsung Galaxy S20+ support eSIM. Check your phone settings to confirm." },
      ],
    },
  },
  {
    slug: "europe",
    region: "Europe",
    names: {
      "zh-TW": "歐洲 eSIM 推薦 2026",
      "zh-CN": "欧洲 eSIM 推荐 2026",
      en: "Best eSIM for Europe 2026",
      ja: "ヨーロッパeSIM おすすめ 2026",
      ko: "유럽 eSIM 추천 2026",
      th: "eSIM ยุโรป แนะนำ 2026",
    },
    descriptions: {
      "zh-TW": "遊覽歐洲多國？選購 SIM uncle 歐洲 eSIM，一張 eSIM 暢遊多國，支援 30+ 歐洲國家，4G/5G 網絡覆蓋，即買即用。",
      "zh-CN": "游览欧洲多国？选购 SIM uncle 欧洲 eSIM，一张 eSIM 畅游多国，支持 30+ 欧洲国家，4G/5G 网络覆盖，即买即用。",
      en: "Traveling across Europe? Get a Europe eSIM from SIM uncle — one eSIM for 30+ countries, 4G/5G coverage, instant activation.",
      ja: "ヨーロッパ旅行に。SIM uncleのヨーロッパeSIMは30カ国以上対応、4G/5G対応、即時開通。",
      ko: "유럽 여행에 eSIM을. SIM uncle 유럽 eSIM은 30개국 이상 지원, 4G/5G, 즉시 개통.",
      th: "เดินทางทั่วยุโรป? eSIM ยุโรปจาก SIM uncle — eSIM เดียวใช้ได้ 30+ ประเทศ 4G/5G เปิดใช้งานทันที",
    },
    keywords: {
      "zh-TW": ["歐洲 eSIM", "歐洲上網卡", "歐洲旅遊 eSIM", "歐洲多國 eSIM"],
      "zh-CN": ["欧洲 eSIM", "欧洲上网卡", "欧洲旅游 eSIM"],
      en: ["Europe eSIM", "best eSIM for Europe", "European travel eSIM", "multi-country Europe eSIM"],
      ja: ["ヨーロッパeSIM", "ヨーロッパ旅行 eSIM", "ヨーロッパ データSIM"],
      ko: ["유럽 eSIM", "유럽 여행 eSIM", "유럽 데이터 eSIM"],
      th: ["eSIM ยุโรป", "ซิมยุโรป", "eSIM ท่องเที่ยวยุโรป"],
    },
    emoji: "🇪🇺",
    highlights: {
      "zh-TW": ["覆蓋 30+ 歐洲國家", "一張 eSIM 多國通用", "即時激活，掃碼即用", "無需換 SIM 卡"],
      en: ["30+ European countries covered", "One eSIM for multiple countries", "Instant activation via QR code", "No SIM swap needed"],
      ja: ["30カ国以上対応", "1枚のeSIMで複数国", "QRコードで即時開通", "SIM交換不要"],
      ko: ["30개국 이상 지원", "하나의 eSIM으로 여러 나라", "QR코드로 즉시 개통", "SIM 교체 불필요"],
      th: ["ครอบคลุม 30+ ประเทศในยุโรป", "eSIM เดียวใช้ได้หลายประเทศ", "เปิดใช้งานทันทีผ่าน QR Code", "ไม่ต้องเปลี่ยนซิม"],
      "zh-CN": ["覆盖 30+ 欧洲国家", "一张 eSIM 多国通用", "即时激活，扫码即用", "无需换 SIM 卡"],
    },
    faqs: {
      "zh-TW": [
        { q: "歐洲 eSIM 可以用在哪些國家？", a: "我們的歐洲 eSIM 方案覆蓋英國、法國、德國、意大利、西班牙、荷蘭等 30+ 個歐洲國家。" },
        { q: "歐洲 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達歐洲後掃描 QR Code 即可激活，全程不需換 SIM 卡。" },
        { q: "歐洲 eSIM 數據用完後怎辦？", a: "數據用完後可以在 SIM uncle 購買加值方案（Top-up），或重新購買新方案。" },
      ],
      en: [
        { q: "Which countries does the Europe eSIM cover?", a: "Our Europe eSIM covers 30+ countries including UK, France, Germany, Italy, Spain, Netherlands, and more." },
        { q: "How do I activate my Europe eSIM?", a: "After purchase, you'll receive a QR code instantly. Scan it when you arrive in Europe to activate." },
        { q: "What happens when I run out of data?", a: "You can purchase a top-up from SIM uncle or buy a new plan." },
      ],
    },
  },
  {
    slug: "thailand",
    searchQuery: "Thailand",
    names: {
      "zh-TW": "泰國 eSIM 推薦 2026",
      "zh-CN": "泰国 eSIM 推荐 2026",
      en: "Best eSIM for Thailand 2026",
      ja: "タイeSIM おすすめ 2026",
      ko: "태국 eSIM 추천 2026",
      th: "eSIM ไทย แนะนำ 2026",
    },
    descriptions: {
      "zh-TW": "去泰國旅遊？選購 SIM uncle 泰國 eSIM，即買即用，支援 4G/5G 網絡，曼谷、清邁、普吉島全覆蓋，無需換 SIM 卡。",
      "zh-CN": "去泰国旅游？选购 SIM uncle 泰国 eSIM，即买即用，支持 4G/5G 网络，曼谷、清迈、普吉岛全覆盖，无需换 SIM 卡。",
      en: "Visiting Thailand? Get a Thailand eSIM from SIM uncle — instant activation, 4G/5G coverage across Bangkok, Chiang Mai, Phuket and more.",
      ja: "タイ旅行に。SIM uncleのタイeSIMはバンコク・チェンマイ・プーケット全域4G/5G対応、即時開通。",
      ko: "태국 여행에 eSIM을. SIM uncle 태국 eSIM은 방콕, 치앙마이, 푸켓 전역 4G/5G 지원, 즉시 개통.",
      th: "เที่ยวไทย? eSIM ไทยจาก SIM uncle — เปิดใช้งานทันที 4G/5G ครอบคลุมกรุงเทพฯ เชียงใหม่ ภูเก็ต",
    },
    keywords: {
      "zh-TW": ["泰國 eSIM", "泰國上網卡", "泰國旅遊 eSIM", "泰國 eSIM 推薦"],
      "zh-CN": ["泰国 eSIM", "泰国上网卡", "泰国旅游 eSIM"],
      en: ["Thailand eSIM", "best eSIM for Thailand", "Thailand travel eSIM", "Bangkok eSIM"],
      ja: ["タイeSIM", "タイ旅行 eSIM", "バンコク eSIM"],
      ko: ["태국 eSIM", "태국 여행 eSIM", "방콕 eSIM"],
      th: ["eSIM ไทย", "ซิมไทย", "eSIM ท่องเที่ยวไทย"],
    },
    emoji: "🇹🇭",
    highlights: {
      "zh-TW": ["覆蓋全泰國 4G/5G 網絡", "即時激活，掃碼即用", "無需換 SIM 卡", "曼谷、清邁、普吉島全覆蓋"],
      en: ["Full Thailand 4G/5G coverage", "Instant activation via QR code", "No SIM swap needed", "Bangkok, Chiang Mai, Phuket covered"],
      ja: ["タイ全土4G/5G対応", "QRコードで即時開通", "SIM交換不要", "バンコク・チェンマイ・プーケット対応"],
      ko: ["태국 전역 4G/5G 지원", "QR코드로 즉시 개통", "SIM 교체 불필요", "방콕, 치앙마이, 푸켓 지원"],
      th: ["ครอบคลุม 4G/5G ทั่วไทย", "เปิดใช้งานทันทีผ่าน QR Code", "ไม่ต้องเปลี่ยนซิม", "กรุงเทพฯ เชียงใหม่ ภูเก็ต"],
      "zh-CN": ["覆盖全泰国 4G/5G 网络", "即时激活，扫码即用", "无需换 SIM 卡", "曼谷、清迈、普吉岛全覆盖"],
    },
    faqs: {
      "zh-TW": [
        { q: "泰國 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達泰國後掃描 QR Code 即可激活，全程不需換 SIM 卡。" },
        { q: "泰國 eSIM 支援哪些網絡？", a: "我們的泰國 eSIM 方案支援 AIS、DTAC 或 True Move H 網絡，覆蓋全泰國 4G/5G 訊號。" },
        { q: "泰國 eSIM 有無限數據嗎？", a: "有！我們提供多款泰國無限數據 eSIM 方案，適合長期旅遊或需要大量數據的用戶。" },
      ],
      en: [
        { q: "How do I activate my Thailand eSIM?", a: "After purchase, you'll receive a QR code instantly. Scan it when you arrive in Thailand to activate." },
        { q: "Which networks does Thailand eSIM support?", a: "Our Thailand eSIM plans run on AIS, DTAC, or True Move H networks with nationwide 4G/5G coverage." },
        { q: "Is unlimited data available for Thailand?", a: "Yes! We offer unlimited data Thailand eSIM plans, perfect for extended stays or heavy data users." },
      ],
    },
  },
  {
    slug: "korea",
    searchQuery: "Korea",
    names: {
      "zh-TW": "韓國 eSIM 推薦 2026",
      "zh-CN": "韩国 eSIM 推荐 2026",
      en: "Best eSIM for Korea 2026",
      ja: "韓国eSIM おすすめ 2026",
      ko: "한국 eSIM 추천 2026",
      th: "eSIM เกาหลี แนะนำ 2026",
    },
    descriptions: {
      "zh-TW": "去韓國旅遊？選購 SIM uncle 韓國 eSIM，即買即用，支援 4G/5G 網絡，首爾、釜山、濟州島全覆蓋，無需換 SIM 卡。",
      "zh-CN": "去韩国旅游？选购 SIM uncle 韩国 eSIM，即买即用，支持 4G/5G 网络，首尔、釜山、济州岛全覆盖，无需换 SIM 卡。",
      en: "Visiting Korea? Get a Korea eSIM from SIM uncle — instant activation, 4G/5G coverage across Seoul, Busan, Jeju Island and more.",
      ja: "韓国旅行に。SIM uncleの韓国eSIMはソウル・釜山・済州島全域4G/5G対応、即時開通。",
      ko: "한국 여행에 eSIM을. SIM uncle 한국 eSIM은 서울, 부산, 제주도 전역 4G/5G 지원, 즉시 개통.",
      th: "เที่ยวเกาหลี? eSIM เกาหลีจาก SIM uncle — เปิดใช้งานทันที 4G/5G ครอบคลุมโซล ปูซาน เกาะเชจู",
    },
    keywords: {
      "zh-TW": ["韓國 eSIM", "韓國上網卡", "韓國旅遊 eSIM", "韓國 eSIM 推薦"],
      "zh-CN": ["韩国 eSIM", "韩国上网卡", "韩国旅游 eSIM"],
      en: ["Korea eSIM", "best eSIM for Korea", "South Korea travel eSIM", "Seoul eSIM"],
      ja: ["韓国eSIM", "韓国旅行 eSIM", "ソウル eSIM"],
      ko: ["한국 eSIM", "한국 여행 eSIM", "서울 eSIM"],
      th: ["eSIM เกาหลี", "ซิมเกาหลี", "eSIM ท่องเที่ยวเกาหลี"],
    },
    emoji: "🇰🇷",
    highlights: {
      "zh-TW": ["覆蓋全韓國 4G/5G 網絡", "首爾、釜山、濟州島全覆蓋", "即時激活，掃碼即用", "無需換 SIM 卡"],
      en: ["Full Korea 4G/5G coverage", "Seoul, Busan, Jeju covered", "Instant activation via QR code", "No SIM swap needed"],
      ja: ["韓国全土4G/5G対応", "ソウル・釜山・済州島対応", "QRコードで即時開通", "SIM交換不要"],
      ko: ["한국 전역 4G/5G 지원", "서울, 부산, 제주도 지원", "QR코드로 즉시 개통", "SIM 교체 불필요"],
      th: ["ครอบคลุม 4G/5G ทั่วเกาหลี", "โซล ปูซาน เกาะเชจู", "เปิดใช้งานทันทีผ่าน QR Code", "ไม่ต้องเปลี่ยนซิม"],
      "zh-CN": ["覆盖全韩国 4G/5G 网络", "首尔、釜山、济州岛全覆盖", "即时激活，扫码即用", "无需换 SIM 卡"],
    },
    faqs: {
      "zh-TW": [
        { q: "韓國 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達韓國後掃描 QR Code 即可激活，全程不需換 SIM 卡。" },
        { q: "韓國 eSIM 支援哪些網絡？", a: "我們的韓國 eSIM 方案支援 SK Telecom、KT 或 LG U+ 網絡，覆蓋全韓國 4G/5G 訊號。" },
        { q: "韓國 eSIM 可以在首爾地鐵使用嗎？", a: "可以！我們的韓國 eSIM 方案在首爾地鐵全線均有訊號覆蓋，方便你隨時導航。" },
      ],
      "zh-CN": [
        { q: "韩国 eSIM 如何激活？", a: "购买后即时收到 QR Code，到达韩国后扫描 QR Code 即可激活，全程不需换 SIM 卡。" },
        { q: "韩国 eSIM 支持哪些网络？", a: "我们的韩国 eSIM 方案支持 SK Telecom、KT 或 LG U+ 网络，覆盖全韩国 4G/5G 信号。" },
        { q: "韩国 eSIM 可以在首尔地铁使用吗？", a: "可以！我们的韩国 eSIM 方案在首尔地铁全线均有信号覆盖，方便随时导航。" },
      ],
      en: [
        { q: "How do I activate my Korea eSIM?", a: "After purchase, you'll receive a QR code instantly. Scan it when you arrive in Korea to activate." },
        { q: "Which networks does Korea eSIM support?", a: "Our Korea eSIM plans run on SK Telecom, KT, or LG U+ networks with nationwide 4G/5G coverage." },
        { q: "Does Korea eSIM work on Seoul Metro?", a: "Yes! Our Korea eSIM plans have full coverage on the Seoul Metro, so you can navigate anytime." },
      ],
      ja: [
        { q: "韓国eSIMの開通方法は？", a: "購入後すぐにQRコードが届きます。韓国到着後にQRコードをスキャンして開通してください。SIM交換は不要です。" },
        { q: "韓国eSIMはどのネットワークに対応していますか？", a: "SK Telecom、KT、LG U+ネットワークに対応し、韓国全土で4G/5Gをご利用いただけます。" },
        { q: "ソウルの地下鉄でも使えますか？", a: "はい！ソウル地下鉄全線でご利用いただけます。" },
      ],
      ko: [
        { q: "한국 eSIM은 어떻게 개통하나요?", a: "구매 후 즉시 QR코드를 받으실 수 있습니다. 한국 도착 후 QR코드를 스캔하면 개통됩니다. SIM 교체가 필요 없습니다." },
        { q: "한국 eSIM은 어떤 네트워크를 지원하나요?", a: "SK텔레콤, KT, LG U+ 네트워크를 지원하며 전국 4G/5G 커버리지를 제공합니다." },
        { q: "서울 지하철에서도 사용할 수 있나요?", a: "네! 서울 지하철 전 노선에서 사용 가능합니다." },
      ],
      th: [
        { q: "วิธีเปิดใช้งาน eSIM เกาหลีอย่างไร?", a: "หลังจากซื้อจะได้รับ QR Code ทันที เมื่อถึงเกาหลีให้สแกน QR Code เพื่อเปิดใช้งาน ไม่ต้องเปลี่ยนซิม" },
        { q: "eSIM เกาหลีรองรับเครือข่ายอะไรบ้าง?", a: "รองรับเครือข่าย SK Telecom, KT และ LG U+ ครอบคลุม 4G/5G ทั่วเกาหลี" },
        { q: "ใช้งานในรถไฟใต้ดินโซลได้ไหม?", a: "ได้เลย! ครอบคลุมทุกสายรถไฟใต้ดินในโซล" },
      ],
    },
  },
  {
    slug: "taiwan",
    searchQuery: "Taiwan",
    names: { "zh-TW": "台灣 eSIM 推薦 2026", "zh-CN": "台湾 eSIM 推荐 2026", en: "Best eSIM for Taiwan 2026", ja: "台湾eSIM おすすめ 2026", ko: "대만 eSIM 추천 2026", th: "eSIM ไต้หวัน แนะนำ 2026" },
    descriptions: { "zh-TW": "去台灣旅遊？選購 SIM uncle 台灣 eSIM，即買即用，支援 4G/5G 網絡，台北、高雄、台南全覆蓋。", "zh-CN": "去台湾旅游？选购 SIM uncle 台湾 eSIM，即买即用，支持 4G/5G 网络。", en: "Visiting Taiwan? Get a Taiwan eSIM from SIM uncle — instant activation, 4G/5G coverage across Taipei, Kaohsiung and more.", ja: "台湾旅行にeSIMを。SIM uncleの台湾eSIMは台北・高雄全域4G/5G対応、即時開通。", ko: "대만 여행에 eSIM을. SIM uncle 대만 eSIM은 타이베이, 가오슝 전역 4G/5G 지원, 즉시 개통.", th: "เที่ยวไต้หวัน? eSIM ไต้หวันจาก SIM uncle — เปิดใช้งานทันที 4G/5G ครอบคลุมไทเป เกาสง" },
    keywords: { "zh-TW": ["台灣 eSIM", "台灣上網卡", "台灣旅遊 eSIM", "台北 eSIM"], "zh-CN": ["台湾 eSIM", "台湾上网卡", "台北 eSIM"], en: ["Taiwan eSIM", "best eSIM for Taiwan", "Taipei eSIM", "Taiwan travel eSIM"], ja: ["台湾eSIM", "台北eSIM"], ko: ["대만 eSIM", "타이베이 eSIM"], th: ["eSIM ไต้หวัน", "eSIM ไทเป"] },
    emoji: "🇹🇼",
    highlights: {
      "zh-TW": ["覆蓋全台灣 4G/5G 網絡", "台北、高雄、台南均有覆蓋", "即時激活，掃碼即用", "無需換 SIM 卡"],
      "zh-CN": ["覆盖全台湾 4G/5G 网络", "台北、高雄、台南全覆盖", "即时激活，扫码即用", "无需换 SIM 卡"],
      en: ["Full Taiwan 4G/5G coverage", "Covers Taipei, Kaohsiung & Tainan", "Instant QR activation", "No SIM swap"],
      ja: ["台湾全土4G/5G対応", "台北・高雄・台南対応", "QRコードで即時開通", "SIM交換不要"],
      ko: ["대만 전역 4G/5G 지원", "타이베이, 가오슝, 타이난 지원", "QR코드로 즉시 개통", "SIM 교체 불필요"],
      th: ["ครอบคลุม 4G/5G ทั่วไต้หวัน", "ไทเป เกาสง ไถหนาน", "เปิดใช้งานทันทีผ่าน QR Code", "ไม่ต้องเปลี่ยนซิม"],
    },
    faqs: {
      "zh-TW": [
        { q: "台灣 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達台灣後掃描 QR Code 即可激活，全程不需換 SIM 卡。" },
        { q: "台灣 eSIM 支援哪些網絡？", a: "我們的台灣 eSIM 方案支援中華電信、台灣大哥大或遠傳電信網絡，覆蓋全台灣 4G/5G 訊號。" },
        { q: "台灣 eSIM 可以在台北捷運使用嗎？", a: "可以！我們的台灣 eSIM 方案在台北捷運全線均有訊號覆蓋，方便你隨時導航。" },
      ],
      "zh-CN": [
        { q: "台湾 eSIM 如何激活？", a: "购买后即时收到 QR Code，到达台湾后扫描 QR Code 即可激活，全程不需换 SIM 卡。" },
        { q: "台湾 eSIM 支持哪些网络？", a: "我们的台湾 eSIM 方案支持中华电信、台湾大哥大或远传电信网络，覆盖全台湾 4G/5G 信号。" },
        { q: "台湾 eSIM 可以在台北捷运使用吗？", a: "可以！我们的台湾 eSIM 方案在台北捷运全线均有信号覆盖，方便随时导航。" },
      ],
      en: [
        { q: "How do I activate my Taiwan eSIM?", a: "After purchase, scan the QR code upon arrival in Taiwan to activate. No SIM swap needed." },
        { q: "Which networks does Taiwan eSIM support?", a: "Our Taiwan eSIM plans run on Chunghwa Telecom, Taiwan Mobile, or FarEasTone networks with nationwide 4G/5G coverage." },
        { q: "Does Taiwan eSIM work on Taipei MRT?", a: "Yes! Our Taiwan eSIM plans have full coverage on the Taipei MRT, so you can navigate anytime." },
      ],
      ja: [
        { q: "台湾eSIMの開通方法は？", a: "購入後すぐにQRコードが届きます。台湾到着後にQRコードをスキャンして開通してください。SIM交換は不要です。" },
        { q: "台湾eSIMはどのネットワークに対応していますか？", a: "中華電信、台湾大哥大、遠傳電信ネットワークに対応し、台湾全土で4G/5Gをご利用いただけます。" },
        { q: "台北MRTでも使えますか？", a: "はい！台北MRT全線でご利用いただけます。" },
      ],
      ko: [
        { q: "대만 eSIM은 어떻게 개통하나요?", a: "구매 후 즉시 QR코드를 받으실 수 있습니다. 대만 도착 후 QR코드를 스캔하면 개통됩니다. SIM 교체가 필요 없습니다." },
        { q: "대만 eSIM은 어떤 네트워크를 지원하나요?", a: "중화전신, 대만대가대, 원전전신 네트워크를 지원하며 전국 4G/5G 커버리지를 제공합니다." },
        { q: "타이베이 MRT에서도 사용할 수 있나요?", a: "네! 타이베이 MRT 전 노선에서 사용 가능합니다." },
      ],
      th: [
        { q: "วิธีเปิดใช้งาน eSIM ไต้หวันอย่างไร?", a: "หลังจากซื้อจะได้รับ QR Code ทันที เมื่อถึงไต้หวันให้สแกน QR Code เพื่อเปิดใช้งาน ไม่ต้องเปลี่ยนซิม" },
        { q: "eSIM ไต้หวันรองรับเครือข่ายอะไรบ้าง?", a: "รองรับเครือข่าย Chunghwa Telecom, Taiwan Mobile และ FarEasTone ครอบคลุม 4G/5G ทั่วไต้หวัน" },
        { q: "ใช้งานในรถไฟฟ้า MRT ไทเปได้ไหม?", a: "ได้เลย! ครอบคลุมทุกสายรถไฟฟ้า MRT ในไทเป" },
      ],
    },
  },
  {
    slug: "singapore",
    searchQuery: "Singapore",
    names: { "zh-TW": "新加坡 eSIM 推薦 2026", "zh-CN": "新加坡 eSIM 推荐 2026", en: "Best eSIM for Singapore 2026", ja: "シンガポールeSIM おすすめ 2026", ko: "싱가포르 eSIM 추천 2026", th: "eSIM สิงคโปร์ แนะนำ 2026" },
    descriptions: { "zh-TW": "去新加坡旅遊？選購 SIM uncle 新加坡 eSIM，即買即用，支援 4G/5G 網絡，無需換 SIM 卡。", "zh-CN": "去新加坡旅游？选购 SIM uncle 新加坡 eSIM，即买即用，支持 4G/5G 网络。", en: "Visiting Singapore? Get a Singapore eSIM from SIM uncle — instant activation, 4G/5G coverage, no SIM swap needed.", ja: "シンガポール旅行にeSIMを。SIM uncleのシンガポールeSIMは即時開通、4G/5G対応。", ko: "싱가포르 여행에 eSIM을. SIM uncle 싱가포르 eSIM은 즉시 개통, 4G/5G 지원.", th: "เที่ยวสิงคโปร์? eSIM สิงคโปร์จาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["新加坡 eSIM", "新加坡上網卡", "新加坡旅遊 eSIM"], "zh-CN": ["新加坡 eSIM", "新加坡上网卡"], en: ["Singapore eSIM", "best eSIM for Singapore", "Singapore travel eSIM"], ja: ["シンガポールeSIM"], ko: ["싱가포르 eSIM"], th: ["eSIM สิงคโปร์"] },
    emoji: "🇸🇬",
    highlights: { "zh-TW": ["覆蓋全新加坡 4G/5G 網絡", "即時激活，掃碼即用", "無需換 SIM 卡", "港幣結算"], en: ["Full Singapore 4G/5G coverage", "Instant QR activation", "No SIM swap", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "新加坡 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達新加坡後掃描 QR Code 即可激活。" }], en: [{ q: "How do I activate my Singapore eSIM?", a: "After purchase, scan the QR code upon arrival in Singapore to activate." }] },
  },
  {
    slug: "usa",
    searchQuery: "United States",
    names: { "zh-TW": "美國 eSIM 推薦 2026", "zh-CN": "美国 eSIM 推荐 2026", en: "Best eSIM for USA 2026", ja: "アメリカeSIM おすすめ 2026", ko: "미국 eSIM 추천 2026", th: "eSIM สหรัฐอเมริกา แนะนำ 2026" },
    descriptions: { "zh-TW": "去美國旅遊？選購 SIM uncle 美國 eSIM，即買即用，支援 4G/5G 網絡，紐約、洛杉磯、拉斯維加斯全覆蓋。", "zh-CN": "去美国旅游？选购 SIM uncle 美国 eSIM，即买即用，支持 4G/5G 网络，纽约、洛杉矶、拉斯维加斯全覆盖。", en: "Visiting the USA? Get a USA eSIM from SIM uncle — instant activation, 4G/5G coverage across New York, Los Angeles, Las Vegas and more.", ja: "アメリカ旅行にeSIMを。SIM uncleのアメリカeSIMはニューヨーク・ロサンゼルス全域4G/5G対応、即時開通。", ko: "미국 여행에 eSIM을. SIM uncle 미국 eSIM은 뉴욕, LA, 라스베가스 전역 4G/5G 지원, 즉시 개통.", th: "เที่ยวสหรัฐอเมริกา? eSIM USA จาก SIM uncle — เปิดใช้งานทันที 4G/5G ครอบคลุมนิวยอร์ก แอลเอ ลาสเวกัส" },
    keywords: { "zh-TW": ["美國 eSIM", "美國上網卡", "美國旅遊 eSIM", "紐約 eSIM"], "zh-CN": ["美国 eSIM", "美国上网卡", "纽约 eSIM"], en: ["USA eSIM", "best eSIM for USA", "America eSIM", "New York eSIM"], ja: ["アメリカeSIM", "ニューヨークeSIM"], ko: ["미국 eSIM", "뉴욕 eSIM"], th: ["eSIM USA", "eSIM นิวยอร์ก"] },
    emoji: "🇺🇸",
    highlights: { "zh-TW": ["覆蓋全美國 4G/5G 網絡", "紐約、洛杉磯、拉斯維加斯均有覆蓋", "即時激活，掃碼即用", "無需換 SIM 卡"], en: ["Full USA 4G/5G coverage", "Covers NY, LA, Las Vegas & more", "Instant QR activation", "No SIM swap"] },
    faqs: { "zh-TW": [{ q: "美國 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達美國後掃描 QR Code 即可激活。" }, { q: "美國 eSIM 覆蓋哪些州份？", a: "我們的美國 eSIM 覆蓋全美 50 個州，包括夏威夷及阿拉斯加。" }], en: [{ q: "How do I activate my USA eSIM?", a: "After purchase, scan the QR code upon arrival in the USA to activate." }, { q: "Which states does the USA eSIM cover?", a: "Our USA eSIM covers all 50 states including Hawaii and Alaska." }] },
  },
  {
    slug: "china",
    searchQuery: "China",
    names: { "zh-TW": "中國 eSIM 推薦 2026", "zh-CN": "中国 eSIM 推荐 2026", en: "Best eSIM for China 2026", ja: "中国eSIM おすすめ 2026", ko: "중국 eSIM 추천 2026", th: "eSIM จีน แนะนำ 2026" },
    descriptions: { "zh-TW": "去中國旅遊？選購 SIM uncle 中國 eSIM，即買即用，支援 4G/5G 網絡，北京、上海、廣州全覆蓋，無需換 SIM 卡。", "zh-CN": "去中国旅游？选购 SIM uncle 中国 eSIM，即买即用，支持 4G/5G 网络，北京、上海、广州全覆盖。", en: "Visiting China? Get a China eSIM from SIM uncle — instant activation, 4G/5G coverage across Beijing, Shanghai, Guangzhou and more.", ja: "中国旅行にeSIMを。SIM uncleの中国eSIMは北京・上海・広州全域4G/5G対応、即時開通。", ko: "중국 여행에 eSIM을. SIM uncle 중국 eSIM은 베이징, 상하이, 광저우 전역 4G/5G 지원, 즉시 개통.", th: "เที่ยวจีน? eSIM จีนจาก SIM uncle — เปิดใช้งานทันที 4G/5G ครอบคลุมปักกิ่ง เซี่ยงไฮ้ กวางโจว" },
    keywords: { "zh-TW": ["中國 eSIM", "中國上網卡", "中國旅遊 eSIM", "北京 eSIM"], "zh-CN": ["中国 eSIM", "中国上网卡", "北京 eSIM"], en: ["China eSIM", "best eSIM for China", "Beijing eSIM", "Shanghai eSIM"], ja: ["中国eSIM", "北京eSIM"], ko: ["중국 eSIM", "베이징 eSIM"], th: ["eSIM จีน", "eSIM ปักกิ่ง"] },
    emoji: "🇨🇳",
    highlights: { "zh-TW": ["覆蓋全中國 4G/5G 網絡", "北京、上海、廣州均有覆蓋", "即時激活，掃碼即用", "無需換 SIM 卡"], en: ["Full China 4G/5G coverage", "Covers Beijing, Shanghai & Guangzhou", "Instant QR activation", "No SIM swap"] },
    faqs: { "zh-TW": [{ q: "中國 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達中國後掃描 QR Code 即可激活。" }, { q: "中國 eSIM 可以訪問 Google 嗎？", a: "部分中國 eSIM 方案包含 VPN 功能，可訪問 Google、YouTube 等服務。請選擇含 VPN 的方案。" }], en: [{ q: "How do I activate my China eSIM?", a: "After purchase, scan the QR code upon arrival in China to activate." }, { q: "Can I access Google with China eSIM?", a: "Some China eSIM plans include VPN functionality to access Google, YouTube and other services. Choose a plan that includes VPN." }] },
  },
  {
    slug: "india",
    searchQuery: "India",
    names: { "zh-TW": "印度 eSIM 推薦 2026", "zh-CN": "印度 eSIM 推荐 2026", en: "Best eSIM for India 2026", ja: "インドeSIM おすすめ 2026", ko: "인도 eSIM 추천 2026", th: "eSIM อินเดีย แนะนำ 2026" },
    descriptions: { "zh-TW": "去印度旅遊？選購 SIM uncle 印度 eSIM，即買即用，支援 4G/5G 網絡，無需換 SIM 卡。", "zh-CN": "去印度旅游？选购 SIM uncle 印度 eSIM，即买即用，支持 4G/5G 网络。", en: "Visiting India? Get an India eSIM from SIM uncle — instant activation, 4G/5G coverage, no SIM swap needed.", ja: "インド旅行にeSIMを。SIM uncleのインドeSIMは即時開通、4G/5G対応。", ko: "인도 여행에 eSIM을. SIM uncle 인도 eSIM은 즉시 개통, 4G/5G 지원.", th: "เที่ยวอินเดีย? eSIM อินเดียจาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["印度 eSIM", "印度上網卡", "印度旅遊 eSIM"], "zh-CN": ["印度 eSIM", "印度上网卡"], en: ["India eSIM", "best eSIM for India", "India travel eSIM"], ja: ["インドeSIM"], ko: ["인도 eSIM"], th: ["eSIM อินเดีย"] },
    emoji: "🇮🇳",
    highlights: { "zh-TW": ["覆蓋全印度 4G/5G 網絡", "即時激活，掃碼即用", "無需換 SIM 卡", "港幣結算"], en: ["Full India 4G/5G coverage", "Instant QR activation", "No SIM swap", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "印度 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達印度後掃描 QR Code 即可激活。" }], en: [{ q: "How do I activate my India eSIM?", a: "After purchase, scan the QR code upon arrival in India to activate." }] },
  },
  {
    slug: "australia",
    searchQuery: "Australia",
    names: { "zh-TW": "澳洲 eSIM 推薦 2026", "zh-CN": "澳大利亚 eSIM 推荐 2026", en: "Best eSIM for Australia 2026", ja: "オーストラリアeSIM おすすめ 2026", ko: "호주 eSIM 추천 2026", th: "eSIM ออสเตรเลีย แนะนำ 2026" },
    descriptions: { "zh-TW": "前往澳洲旅遊？選購 SIM uncle 澳洲 eSIM，即買即用，支援 4G/5G 網絡。", "zh-CN": "前往澳大利亚旅游？选购 SIM uncle 澳大利亚 eSIM，即买即用，支持 4G/5G 网络。", en: "Traveling to Australia? Get an Australia eSIM from SIM uncle — instant activation, 4G/5G coverage.", ja: "オーストラリア旅行にeSIMを。即時開通、4G/5G対応。", ko: "호주 여행에 eSIM을. 즉시 개통, 4G/5G 지원.", th: "เดินทางไปออสเตรเลีย? eSIM ออสเตรเลียจาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["澳洲 eSIM", "澳洲上網卡", "澳洲旅遊 eSIM"], "zh-CN": ["澳大利亚 eSIM", "澳洲上网卡"], en: ["Australia eSIM", "best eSIM for Australia", "Australia travel eSIM"], ja: ["オーストラリアeSIM"], ko: ["호주 eSIM"], th: ["eSIM ออสเตรเลีย"] },
    emoji: "🇦🇺",
    highlights: { "zh-TW": ["覆蓋全澳洲 4G/5G 網絡", "即時激活，掃碼即用", "無需換 SIM 卡", "港幣結算"], en: ["Full Australia 4G/5G coverage", "Instant QR activation", "No SIM swap", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "澳洲 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達澳洲後掃描 QR Code 即可激活。" }], en: [{ q: "How do I activate my Australia eSIM?", a: "After purchase, scan the QR code upon arrival in Australia to activate." }] },
  },
  {
    slug: "dubai",
    searchQuery: "UAE",
    names: { "zh-TW": "杜拜 eSIM 推薦 2026", "zh-CN": "迪拜 eSIM 推荐 2026", en: "Best eSIM for Dubai 2026", ja: "ドバイeSIM おすすめ 2026", ko: "두바이 eSIM 추천 2026", th: "eSIM ดูไบ แนะนำ 2026" },
    descriptions: { "zh-TW": "前往杜拜旅遊？選購 SIM uncle 杜拜 eSIM，即買即用，支援 4G/5G 網絡，無需換 SIM 卡。", "zh-CN": "前往迪拜旅游？选购 SIM uncle 迪拜 eSIM，即买即用，支持 4G/5G 网络。", en: "Traveling to Dubai? Get a Dubai eSIM from SIM uncle — instant activation, 4G/5G coverage, no SIM swap needed.", ja: "ドバイ旅行にeSIMを。SIM uncleのドバイeSIMは即時開通、4G/5G対応。", ko: "두바이 여행에 eSIM을. SIM uncle 두바이 eSIM은 즉시 개통, 4G/5G 지원.", th: "เดินทางไปดูไบ? eSIM ดูไบจาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["杜拜 eSIM", "杜拜上網卡", "杜拜旅遊 eSIM", "UAE eSIM"], "zh-CN": ["迪拜 eSIM", "迪拜上网卡", "UAE eSIM"], en: ["Dubai eSIM", "best eSIM for Dubai", "UAE eSIM", "Dubai travel eSIM"], ja: ["ドバイeSIM", "UAEeSIM"], ko: ["두바이 eSIM", "UAE eSIM"], th: ["eSIM ดูไบ", "eSIM UAE"] },
    emoji: "🇦🇪",
    highlights: { "zh-TW": ["覆蓋杜拜及全 UAE 4G/5G 網絡", "即時激活，掃碼即用", "無需換 SIM 卡", "港幣結算"], en: ["Dubai & UAE 4G/5G coverage", "Instant QR activation", "No SIM swap", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "杜拜 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達杜拜後掃描 QR Code 即可激活。" }, { q: "杜拜 eSIM 覆蓋哪些地區？", a: "我們的杜拜 eSIM 方案覆蓋整個阿聯酋（UAE），包括杜拜、阿布扎比、沙迦等城市。" }], en: [{ q: "How do I activate my Dubai eSIM?", a: "After purchase, scan the QR code upon arrival in Dubai to activate instantly." }, { q: "What areas does the Dubai eSIM cover?", a: "Our Dubai eSIM covers the entire UAE including Dubai, Abu Dhabi, and Sharjah." }] },
  },
  {
    slug: "uae",
    searchQuery: "UAE",
    names: { "zh-TW": "阿聯酋 eSIM 推薦 2026", "zh-CN": "阿联酋 eSIM 推荐 2026", en: "Best eSIM for UAE 2026", ja: "UAEeSIM おすすめ 2026", ko: "UAE eSIM 추천 2026", th: "eSIM UAE แนะนำ 2026" },
    descriptions: { "zh-TW": "前往阿聯酋旅遊？選購 SIM uncle 阿聯酋 eSIM，即買即用，支援 4G/5G 網絡。", "zh-CN": "前往阿联酋旅游？选购 SIM uncle 阿联酋 eSIM，即买即用，支持 4G/5G 网络。", en: "Traveling to UAE? Get a UAE eSIM from SIM uncle — instant activation, 4G/5G coverage.", ja: "UAE旅行にeSIMを。即時開通、4G/5G対応。", ko: "UAE 여행에 eSIM을. 즉시 개통, 4G/5G 지원.", th: "เดินทางไป UAE? eSIM UAE จาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["阿聯酋 eSIM", "UAE eSIM", "阿布扎比 eSIM"], "zh-CN": ["阿联酋 eSIM", "UAE eSIM"], en: ["UAE eSIM", "best eSIM for UAE", "Abu Dhabi eSIM"], ja: ["UAEeSIM"], ko: ["UAE eSIM"], th: ["eSIM UAE"] },
    emoji: "🇦🇪",
    highlights: { "zh-TW": ["覆蓋全 UAE 4G/5G 網絡", "即時激活，掃碼即用", "無需換 SIM 卡", "港幣結算"], en: ["Full UAE 4G/5G coverage", "Instant QR activation", "No SIM swap", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "阿聯酋 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達阿聯酋後掃描 QR Code 即可激活。" }], en: [{ q: "How do I activate my UAE eSIM?", a: "After purchase, scan the QR code upon arrival in UAE to activate." }] },
  },
  {
    slug: "turkey",
    searchQuery: "Turkey",
    names: { "zh-TW": "土耳其 eSIM 推薦 2026", "zh-CN": "土耳其 eSIM 推荐 2026", en: "Best eSIM for Turkey 2026", ja: "トルコeSIM おすすめ 2026", ko: "터키 eSIM 추천 2026", th: "eSIM ตุรกี แนะนำ 2026" },
    descriptions: { "zh-TW": "前往土耳其旅遊？選購 SIM uncle 土耳其 eSIM，即買即用，支援 4G/5G 網絡，無需換 SIM 卡。", "zh-CN": "前往土耳其旅游？选购 SIM uncle 土耳其 eSIM，即买即用，支持 4G/5G 网络。", en: "Traveling to Turkey? Get a Turkey eSIM from SIM uncle — instant activation, 4G/5G coverage, no SIM swap needed.", ja: "トルコ旅行にeSIMを。SIM uncleのトルコeSIMは即時開通、4G/5G対応。", ko: "터키 여행에 eSIM을. SIM uncle 터키 eSIM은 즉시 개통, 4G/5G 지원.", th: "เดินทางไปตุรกี? eSIM ตุรกีจาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["土耳其 eSIM", "土耳其上網卡", "土耳其旅遊 eSIM", "伊斯坦堡 eSIM"], "zh-CN": ["土耳其 eSIM", "土耳其上网卡", "伊斯坦布尔 eSIM"], en: ["Turkey eSIM", "best eSIM for Turkey", "Istanbul eSIM", "Turkey travel eSIM"], ja: ["トルコeSIM", "イスタンブールeSIM"], ko: ["터키 eSIM", "이스탄불 eSIM"], th: ["eSIM ตุรกี", "eSIM อิสตันบูล"] },
    emoji: "🇹🇷",
    highlights: { "zh-TW": ["覆蓋全土耳其 4G/5G 網絡", "伊斯坦堡、卡帕多奇亞均有覆蓋", "即時激活，掃碼即用", "港幣結算"], en: ["Full Turkey 4G/5G coverage", "Covers Istanbul & Cappadocia", "Instant QR activation", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "土耳其 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達土耳其後掃描 QR Code 即可激活。" }, { q: "土耳其 eSIM 覆蓋哪些城市？", a: "我們的土耳其 eSIM 覆蓋全國，包括伊斯坦堡、安卡拉、卡帕多奇亞等熱門旅遊地點。" }], en: [{ q: "How do I activate my Turkey eSIM?", a: "After purchase, scan the QR code upon arrival in Turkey to activate instantly." }, { q: "Which cities does Turkey eSIM cover?", a: "Our Turkey eSIM covers the entire country including Istanbul, Ankara, and Cappadocia." }] },
  },
  {
    slug: "uk",
    searchQuery: "United Kingdom",
    names: { "zh-TW": "英國 eSIM 推薦 2026", "zh-CN": "英国 eSIM 推荐 2026", en: "Best eSIM for UK 2026", ja: "イギリスeSIM おすすめ 2026", ko: "영국 eSIM 추천 2026", th: "eSIM สหราชอาณาจักร แนะนำ 2026" },
    descriptions: { "zh-TW": "前往英國旅遊？選購 SIM uncle 英國 eSIM，即買即用，支援 4G/5G 網絡。", "zh-CN": "前往英国旅游？选购 SIM uncle 英国 eSIM，即买即用，支持 4G/5G 网络。", en: "Traveling to the UK? Get a UK eSIM from SIM uncle — instant activation, 4G/5G coverage.", ja: "イギリス旅行にeSIMを。即時開通、4G/5G対応。", ko: "영국 여행에 eSIM을. 즉시 개통, 4G/5G 지원.", th: "เดินทางไปสหราชอาณาจักร? eSIM UK จาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["英國 eSIM", "英國上網卡", "英國旅遊 eSIM", "倫敦 eSIM"], "zh-CN": ["英国 eSIM", "英国上网卡", "伦敦 eSIM"], en: ["UK eSIM", "best eSIM for UK", "London eSIM", "England eSIM"], ja: ["イギリスeSIM", "ロンドンeSIM"], ko: ["영국 eSIM", "런던 eSIM"], th: ["eSIM UK", "eSIM ลอนดอน"] },
    emoji: "🇬🇧",
    highlights: { "zh-TW": ["覆蓋全英國 4G/5G 網絡", "倫敦、愛丁堡均有覆蓋", "即時激活，掃碼即用", "港幣結算"], en: ["Full UK 4G/5G coverage", "Covers London & Edinburgh", "Instant QR activation", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "英國 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達英國後掃描 QR Code 即可激活。" }], en: [{ q: "How do I activate my UK eSIM?", a: "After purchase, scan the QR code upon arrival in the UK to activate." }] },
  },
  {
    slug: "canada",
    searchQuery: "Canada",
    names: { "zh-TW": "加拿大 eSIM 推薦 2026", "zh-CN": "加拿大 eSIM 推荐 2026", en: "Best eSIM for Canada 2026", ja: "カナダeSIM おすすめ 2026", ko: "캐나다 eSIM 추천 2026", th: "eSIM แคนาดา แนะนำ 2026" },
    descriptions: { "zh-TW": "前往加拿大旅遊？選購 SIM uncle 加拿大 eSIM，即買即用，支援 4G/5G 網絡，無需換 SIM 卡。", "zh-CN": "前往加拿大旅游？选购 SIM uncle 加拿大 eSIM，即买即用，支持 4G/5G 网络。", en: "Traveling to Canada? Get a Canada eSIM from SIM uncle — instant activation, 4G/5G coverage, no SIM swap needed.", ja: "カナダ旅行にeSIMを。SIM uncleのカナダeSIMは即時開通、4G/5G対応。", ko: "캐나다 여행에 eSIM을. SIM uncle 캐나다 eSIM은 즉시 개통, 4G/5G 지원.", th: "เดินทางไปแคนาดา? eSIM แคนาดาจาก SIM uncle — เปิดใช้งานทันที 4G/5G" },
    keywords: { "zh-TW": ["加拿大 eSIM", "加拿大上網卡", "加拿大旅遊 eSIM", "多倫多 eSIM"], "zh-CN": ["加拿大 eSIM", "加拿大上网卡", "多伦多 eSIM"], en: ["Canada eSIM", "best eSIM for Canada", "Toronto eSIM", "Vancouver eSIM"], ja: ["カナダeSIM", "トロントeSIM"], ko: ["캐나다 eSIM", "토론토 eSIM"], th: ["eSIM แคนาดา", "eSIM โตรอนโต"] },
    emoji: "🇨🇦",
    highlights: { "zh-TW": ["覆蓋全加拿大 4G/5G 網絡", "多倫多、溫哥華均有覆蓋", "即時激活，掃碼即用", "港幣結算"], en: ["Full Canada 4G/5G coverage", "Covers Toronto & Vancouver", "Instant QR activation", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "加拿大 eSIM 如何啟動？", a: "購買後即時收到 QR Code，到達加拿大後掃描 QR Code 即可激活。" }, { q: "加拿大 eSIM 覆蓋哪些城市？", a: "我們的加拿大 eSIM 覆蓋全國，包括多倫多、溫哥華、卡加利、蒙特利爾等主要城市。" }], en: [{ q: "How do I activate my Canada eSIM?", a: "After purchase, scan the QR code upon arrival in Canada to activate instantly." }, { q: "Which cities does Canada eSIM cover?", a: "Our Canada eSIM covers major cities including Toronto, Vancouver, Calgary, and Montreal." }] },
  },
  {
    slug: "asia",
    region: "Asia",
    names: { "zh-TW": "亞洲 eSIM 推薦 2026", "zh-CN": "亚洲 eSIM 推荐 2026", en: "Best Asia eSIM 2026", ja: "アジアeSIM おすすめ 2026", ko: "아시아 eSIM 추천 2026", th: "eSIM เอเชีย แนะนำ 2026" },
    descriptions: { "zh-TW": "計劃遊覽多個亞洲國家？選購 SIM uncle 亞洲多國 eSIM，一張 eSIM 覆蓋多個亞洲國家，即買即用。", "zh-CN": "计划游览多个亚洲国家？选购 SIM uncle 亚洲多国 eSIM，一张 eSIM 覆盖多个亚洲国家。", en: "Planning to visit multiple Asian countries? Get an Asia multi-country eSIM from SIM uncle — one eSIM covers multiple destinations.", ja: "アジア複数国を旅行するなら。SIM uncleのアジア周遊eSIMは一枚で複数国に対応。", ko: "여러 아시아 국가를 여행한다면. SIM uncle 아시아 멀티 eSIM은 하나로 여러 나라 커버.", th: "วางแผนเที่ยวหลายประเทศในเอเชีย? eSIM เอเชียจาก SIM uncle — ซิมเดียวครอบคลุมหลายประเทศ" },
    keywords: { "zh-TW": ["亞洲 eSIM", "亞洲多國 eSIM", "亞洲旅遊 eSIM"], "zh-CN": ["亚洲 eSIM", "亚洲多国 eSIM"], en: ["Asia eSIM", "Asia multi-country eSIM", "Asia travel eSIM"], ja: ["アジアeSIM", "アジア周遊eSIM"], ko: ["아시아 eSIM", "아시아 멀티 eSIM"], th: ["eSIM เอเชีย", "eSIM ท่องเที่ยวเอเชีย"] },
    emoji: "🌏",
    highlights: { "zh-TW": ["一張 eSIM 覆蓋多個亞洲國家", "即時激活，掃碼即用", "無需換 SIM 卡", "港幣結算"], en: ["One eSIM for multiple Asian countries", "Instant QR activation", "No SIM swap", "HKD pricing"] },
    faqs: { "zh-TW": [{ q: "亞洲多國 eSIM 覆蓋哪些國家？", a: "我們的亞洲多國 eSIM 方案覆蓋日本、韓國、泰國、新加坡、台灣、香港等多個亞洲熱門目的地，具體覆蓋國家視乎所選方案。" }], en: [{ q: "Which countries does the Asia eSIM cover?", a: "Our Asia multi-country eSIM covers popular destinations including Japan, Korea, Thailand, Singapore, Taiwan, and Hong Kong. Coverage varies by plan." }] },
  },
  {
    slug: "global",
    names: { "zh-TW": "全球 eSIM 推薦 2026", "zh-CN": "全球 eSIM 推荐 2026", en: "Best Global eSIM 2026", ja: "グローバルeSIM おすすめ 2026", ko: "글로벌 eSIM 추천 2026", th: "eSIM โลก แนะนำ 2026" },
    descriptions: { "zh-TW": "計劃環遊世界？選購 SIM uncle 全球 eSIM，一張 eSIM 覆蓋全球多個國家，即買即用，無需換 SIM 卡。", "zh-CN": "计划环游世界？选购 SIM uncle 全球 eSIM，一张 eSIM 覆盖全球多个国家。", en: "Planning a world trip? Get a Global eSIM from SIM uncle — one eSIM covers multiple countries worldwide, instant activation.", ja: "世界旅行するなら。SIM uncleのグローバルeSIMは世界中の複数国に対応。", ko: "세계 여행을 계획한다면. SIM uncle 글로벌 eSIM은 전 세계 여러 나라 커버.", th: "วางแผนเที่ยวรอบโลก? eSIM โลกจาก SIM uncle — ซิมเดียวครอบคลุมหลายประเทศทั่วโลก" },
    keywords: { "zh-TW": ["全球 eSIM", "全球上網卡", "全球旅遊 eSIM"], "zh-CN": ["全球 eSIM", "全球上网卡"], en: ["Global eSIM", "worldwide eSIM", "international eSIM"], ja: ["グローバルeSIM", "世界対応eSIM"], ko: ["글로벌 eSIM", "전세계 eSIM"], th: ["eSIM โลก", "eSIM นานาชาติ"] },
    emoji: "🌍",
    highlights: { "zh-TW": ["覆蓋全球多個國家", "一張 eSIM 多國通用", "即時激活，掃碼即用", "無需換 SIM 卡"], en: ["Covers multiple countries worldwide", "One eSIM for multiple countries", "Instant QR activation", "No SIM swap"] },
    faqs: { "zh-TW": [{ q: "全球 eSIM 覆蓋哪些國家？", a: "我們的全球 eSIM 方案覆蓋 100+ 個國家，具體覆蓋國家視乎所選方案。" }], en: [{ q: "Which countries does the Global eSIM cover?", a: "Our Global eSIM covers 100+ countries worldwide. Coverage varies by plan." }] },
  },
];

export const DEST_MAP: Record<string, DestinationConfig> = Object.fromEntries(DESTINATIONS.map((d) => [d.slug, d]));

/**
 * Questions that apply to every destination, shown after the destination's own,
 * in the six site languages.
 */
type SiteLang = "zh-TW" | "zh-CN" | "en" | "ja" | "ko" | "th";

const COMMON_FAQS: Record<SiteLang, { q: string; a: string }[]> = {
  "zh-TW": [
    {
      q: "旅行期間一般要用幾多數據？",
      a: "只用地圖、訊息及社交平台的話，一般每日約 500MB 至 1GB 已足夠。經常看影片、視像通話或開熱點分享給其他裝置，建議選擇每日 2GB 以上或無限數據方案。",
    },
    {
      q: "每日計和總量計的方案有甚麼分別？",
      a: "每日方案每天有固定的高速數據量，用完後當日會降速或暫停（視乎方案），翌日重新計算。總量方案在有效期內可自由使用全部數據，用完即止。行程每日用量平均可選每日方案，用量不固定則總量方案較靈活。",
    },
    {
      q: "幾時購買和安裝最好？",
      a: "建議出發前購買，並在有穩定 Wi-Fi 時先安裝 eSIM。付款後 QR Code 會即時以電郵送達。各方案的有效期計算方式請參閱方案說明。",
    },
  ],
  "zh-CN": [
    {
      q: "旅行期间一般要用多少流量？",
      a: "只用地图、消息及社交平台的话，一般每天约 500MB 至 1GB 已足够。经常看视频、视频通话或开热点分享给其他设备，建议选择每天 2GB 以上或无限流量套餐。",
    },
    {
      q: "按天计和按总量计的套餐有什么区别？",
      a: "按天套餐每天有固定的高速流量，用完后当天会降速或暂停（视套餐而定），第二天重新计算。总量套餐在有效期内可自由使用全部流量，用完即止。行程每天用量平均可选按天套餐，用量不固定则总量套餐更灵活。",
    },
    {
      q: "什么时候购买和安装最好？",
      a: "建议出发前购买，并在有稳定 Wi-Fi 时先安装 eSIM。付款后二维码会即时通过电子邮件送达。各套餐的有效期计算方式请参阅套餐说明。",
    },
  ],
  en: [
    {
      q: "How much data do I need for a trip?",
      a: "For maps, messaging and social media, about 500MB to 1GB a day is usually enough. If you watch a lot of video, make video calls or share a hotspot with other devices, choose 2GB a day or more, or an unlimited plan.",
    },
    {
      q: "What is the difference between daily and total-data plans?",
      a: "A daily plan gives a fixed amount of high-speed data each day; after that the speed is reduced or data stops for the day (depending on the plan), and it resets the next day. A total-data plan lets you use the whole allowance any time within the validity period. Daily plans suit steady use; total-data plans are more flexible when your use varies.",
    },
    {
      q: "When should I buy and install it?",
      a: "Buy before you leave and install the eSIM while you have reliable Wi-Fi. The QR code is emailed straight after payment. See each plan's details for how its validity period is counted.",
    },
  ],
  ja: [
    {
      q: "旅行中はどのくらいのデータ量が必要ですか？",
      a: "地図、メッセージ、SNSが中心であれば、通常は1日あたり500MB〜1GBほどで足ります。動画視聴やビデオ通話が多い場合、またはテザリングでほかの端末と共有する場合は、1日2GB以上か無制限プランをおすすめします。",
    },
    {
      q: "1日ごとのプランと総量プランの違いは何ですか？",
      a: "1日ごとのプランは毎日決まった量の高速データが使え、使い切るとその日は低速になるか通信が止まり（プランによります）、翌日にリセットされます。総量プランは有効期間内であれば全データ量を自由に使えます。毎日同じくらい使うなら1日ごとのプラン、使用量にばらつきがあるなら総量プランが便利です。",
    },
    {
      q: "いつ購入してインストールするのがよいですか？",
      a: "出発前に購入し、安定したWi-Fiがあるうちにインストールしておくことをおすすめします。お支払い後、QRコードがすぐにメールで届きます。有効期間の数え方は各プランの説明をご確認ください。",
    },
  ],
  ko: [
    {
      q: "여행 중 데이터는 얼마나 필요한가요?",
      a: "지도, 메신저, SNS 위주라면 보통 하루 500MB~1GB 정도면 충분합니다. 동영상 시청이나 영상 통화가 많거나 핫스팟으로 다른 기기와 함께 쓴다면 하루 2GB 이상 또는 무제한 요금제를 권장합니다.",
    },
    {
      q: "일일 요금제와 총량 요금제는 무엇이 다른가요?",
      a: "일일 요금제는 매일 정해진 고속 데이터를 제공하며, 다 쓰면 그날은 속도가 느려지거나 데이터가 중단되고(요금제에 따라 다름) 다음 날 다시 채워집니다. 총량 요금제는 유효기간 안에 전체 데이터를 자유롭게 쓸 수 있습니다. 매일 비슷하게 쓴다면 일일 요금제, 사용량이 들쭉날쭉하다면 총량 요금제가 더 유연합니다.",
    },
    {
      q: "언제 구매하고 설치하는 것이 좋나요?",
      a: "출발 전에 구매하고, Wi-Fi가 안정적일 때 미리 eSIM을 설치해 두는 것이 좋습니다. 결제 후 QR 코드가 바로 이메일로 전송됩니다. 유효기간 계산 방식은 각 요금제 설명을 확인하세요.",
    },
  ],
  th: [
    {
      q: "ระหว่างเดินทางต้องใช้ข้อมูลประมาณเท่าไร?",
      a: "หากใช้แผนที่ แชต และโซเชียลมีเดียเป็นหลัก โดยทั่วไปวันละประมาณ 500MB ถึง 1GB ก็เพียงพอ หากดูวิดีโอ วิดีโอคอลบ่อย หรือแชร์ฮอตสปอตให้อุปกรณ์อื่น แนะนำแพ็กเกจวันละ 2GB ขึ้นไปหรือแบบไม่จำกัด",
    },
    {
      q: "แพ็กเกจรายวันกับแพ็กเกจแบบปริมาณรวมต่างกันอย่างไร?",
      a: "แพ็กเกจรายวันให้ข้อมูลความเร็วสูงจำนวนคงที่ในแต่ละวัน เมื่อใช้หมด ความเร็วจะลดลงหรือหยุดใช้งานในวันนั้น (ขึ้นอยู่กับแพ็กเกจ) และเริ่มนับใหม่ในวันถัดไป ส่วนแพ็กเกจแบบปริมาณรวมใช้ข้อมูลทั้งหมดได้อย่างอิสระภายในระยะเวลาใช้งาน หากใช้ใกล้เคียงกันทุกวันเลือกแบบรายวัน หากใช้ไม่แน่นอนแบบปริมาณรวมจะยืดหยุ่นกว่า",
    },
    {
      q: "ควรซื้อและติดตั้งเมื่อไร?",
      a: "แนะนำให้ซื้อก่อนออกเดินทาง และติดตั้ง eSIM ขณะที่มี Wi-Fi ที่เสถียร หลังชำระเงิน QR Code จะส่งถึงอีเมลทันที วิธีนับระยะเวลาใช้งานของแต่ละแพ็กเกจดูได้ในรายละเอียดแพ็กเกจ",
    },
  ],
};

function isSiteLang(lang: string): lang is SiteLang {
  return lang in COMMON_FAQS;
}

/**
 * A destination's questions in one language, followed by the questions common to all
 * destinations. Where a destination has no questions of its own in that language, only the
 * common ones are given, so a page is never part one language and part another.
 */
export function destinationFaqs(config: DestinationConfig, lang: string): { q: string; a: string }[] {
  if (!isSiteLang(lang)) return [...(config.faqs["en"] ?? []), ...COMMON_FAQS.en];
  return [...(config.faqs[lang] ?? []), ...COMMON_FAQS[lang]];
}

/** Selling points every destination shares, for destinations with none written in a language. */
const GENERIC_HIGHLIGHTS: Record<SiteLang, string[]> = {
  "zh-TW": ["即時激活，掃碼即用", "無需換 SIM 卡", "港幣結算"],
  "zh-CN": ["即时激活，扫码即用", "无需更换 SIM 卡", "港币结算"],
  en: ["Instant QR activation", "No SIM swap", "HKD pricing"],
  ja: ["QRコードで即時開通", "SIM交換不要", "香港ドル建て"],
  ko: ["QR코드로 즉시 개통", "SIM 교체 불필요", "홍콩 달러 결제"],
  th: ["เปิดใช้งานทันทีผ่าน QR Code", "ไม่ต้องเปลี่ยนซิม", "คิดราคาเป็น HKD"],
};

/** A destination's selling points in one language; the shared ones where it has none of its own. */
export function destinationHighlights(config: DestinationConfig, lang: string): string[] {
  if (config.highlights[lang]) return config.highlights[lang];
  return isSiteLang(lang) ? GENERIC_HIGHLIGHTS[lang] : (config.highlights["en"] ?? []);
}
