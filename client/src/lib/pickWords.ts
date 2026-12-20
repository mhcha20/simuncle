import type { Language } from "@/contexts/LanguageContext";
import { planUsage, usageLevel, type PickKind, type PlanLike, type UsageLevel } from "@shared/topPicks";

type Words = {
  heading: string;
  subheading: (days: number) => string;
  popularSold: string;
  popular: string;
  value: string;
  unlimited: string;
  big: string;
  fit: Record<UsageLevel, string>;
  /** Under ~300 MB a day. */
  minimal: string;
  buy: string;
  showAll: (n: number) => string;
  hideAll: string;
};

const WORDS: Record<Language, Words> = {
  "zh-TW": {
    heading: "幫你揀好咗",
    subheading: (d) => `按一般 ${d} 日左右嘅行程揀，唔使逐個比較`,
    popularSold: "🔥 最多人揀",
    popular: "⭐ 推薦",
    value: "💰 最抵",
    unlimited: "♾️ 無限數據",
    big: "📶 大數據",
    fit: { light: "啱用地圖、WhatsApp、IG 睇相", medium: "上網、IG、間中睇片都夠", heavy: "睇片、開熱點都夠用" },
    minimal: "只夠用地圖同 WhatsApp",
    buy: "立即購買",
    showAll: (n) => `睇晒全部 ${n} 個方案`,
    hideAll: "收起全部方案",
  },
  "zh-CN": {
    heading: "帮你选好了",
    subheading: (d) => `按一般 ${d} 天左右的行程挑选，不用逐个比较`,
    popularSold: "🔥 最多人选",
    popular: "⭐ 推荐",
    value: "💰 最划算",
    unlimited: "♾️ 无限流量",
    big: "📶 大流量",
    fit: { light: "适合地图、微信、刷图", medium: "上网、社交、偶尔看视频都够", heavy: "看视频、开热点都够用" },
    minimal: "只够用地图和微信",
    buy: "立即购买",
    showAll: (n) => `查看全部 ${n} 个方案`,
    hideAll: "收起全部方案",
  },
  en: {
    heading: "Our picks for you",
    subheading: (d) => `Chosen for a typical ${d}-day trip — no need to compare them all`,
    popularSold: "🔥 Most popular",
    popular: "⭐ Recommended",
    value: "💰 Best value",
    unlimited: "♾️ Unlimited",
    big: "📶 Lots of data",
    fit: { light: "Maps, messaging and photos", medium: "Browsing, social media, some video", heavy: "Video and hotspot" },
    minimal: "Maps and messaging only",
    buy: "Buy now",
    showAll: (n) => `See all ${n} plans`,
    hideAll: "Hide all plans",
  },
  ja: {
    heading: "おすすめ3プラン",
    subheading: (d) => `一般的な${d}日間の旅行向けに厳選`,
    popularSold: "🔥 一番人気",
    popular: "⭐ おすすめ",
    value: "💰 お得",
    unlimited: "♾️ 無制限",
    big: "📶 大容量",
    fit: { light: "地図・メッセージ・写真に", medium: "ネット・SNS・たまに動画", heavy: "動画・テザリングも安心" },
    minimal: "地図とメッセージ程度",
    buy: "今すぐ購入",
    showAll: (n) => `全${n}プランを見る`,
    hideAll: "閉じる",
  },
  ko: {
    heading: "추천 요금제",
    subheading: (d) => `일반적인 ${d}일 여행 기준으로 골랐어요`,
    popularSold: "🔥 가장 인기",
    popular: "⭐ 추천",
    value: "💰 가성비",
    unlimited: "♾️ 무제한",
    big: "📶 대용량",
    fit: { light: "지도, 메신저, 사진", medium: "웹, SNS, 가끔 동영상", heavy: "동영상, 핫스팟까지" },
    minimal: "지도와 메신저 정도",
    buy: "바로 구매",
    showAll: (n) => `전체 ${n}개 요금제 보기`,
    hideAll: "접기",
  },
  th: {
    heading: "แผนที่เราแนะนำ",
    subheading: (d) => `เลือกสำหรับทริปทั่วไปประมาณ ${d} วัน`,
    popularSold: "🔥 ขายดีที่สุด",
    popular: "⭐ แนะนำ",
    value: "💰 คุ้มที่สุด",
    unlimited: "♾️ ไม่จำกัด",
    big: "📶 ดาต้าเยอะ",
    fit: { light: "แผนที่ แชท ดูรูป", medium: "เว็บ โซเชียล ดูวิดีโอบ้าง", heavy: "ดูวิดีโอ แชร์ฮอตสปอตได้" },
    minimal: "แค่แผนที่และแชท",
    buy: "ซื้อเลย",
    showAll: (n) => `ดูทั้งหมด ${n} แผน`,
    hideAll: "ซ่อน",
  },
};

export function pickWords(lang: Language): Words {
  return WORDS[lang] ?? WORDS["zh-TW"];
}

/** Badge for a picked plan. */
export function pickLabel(kind: PickKind, bySales: boolean, plan: PlanLike, lang: Language): string {
  const w = pickWords(lang);
  if (kind === "popular") return bySales ? w.popularSold : w.popular;
  if (kind === "value") return w.value;
  return planUsage(plan).unlimited ? w.unlimited : w.big;
}

/** One line on who the plan suits ("上網、IG、間中睇片都夠"), or null when the data amount is unknown. */
export function planFit(plan: PlanLike, lang: Language): string | null {
  const perDay = planUsage(plan).perDayGb;
  const level = usageLevel(perDay);
  if (!level) return null;
  return perDay != null && perDay < 0.3 ? pickWords(lang).minimal : pickWords(lang).fit[level];
}
