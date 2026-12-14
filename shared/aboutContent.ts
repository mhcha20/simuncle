/**
 * Text of the About page (/about), in the six site languages.
 * Used by the page (client/src/pages/About.tsx) and by the server, which writes the
 * Traditional Chinese version into the HTML it sends (server/seoContent.ts).
 *
 * Only facts the shop already states elsewhere belong here. Refunds: the owner's rule
 * (2026-12-14) is that eSIMs are not refundable; a faulty eSIM is replaced.
 */
import { SITE, type SiteLang } from "./siteFacts";

export interface AboutCopy {
  title: string;
  back: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}

const WA = SITE.whatsappDisplay;
const EMAIL = SITE.email;

export const ABOUT: Record<SiteLang, AboutCopy> = {
  "zh-TW": {
    title: "關於 SIM uncle",
    back: "返回主頁",
    intro: `SIM uncle（simuncle.com）是香港的旅遊 eSIM 網上商店，由 ${SITE.legalName} 營運，${SITE.foundingDate} 年成立，為旅客提供覆蓋 200+ 個國家及地區的 eSIM 數據方案。`,
    sections: [
      {
        heading: "我們提供甚麼",
        body: [
          "單一國家、地區多國及全球 eSIM 數據方案，設有不同天數及數據量，亦有無限數據方案。",
          "所有方案支援 4G 網絡，部分支援 5G；現有 eSIM 數據不足時可購買增值方案。",
        ],
      },
      {
        heading: "如何購買及使用",
        body: [
          "在網站選擇目的地及方案並完成付款，QR Code 會即時以電郵送達。",
          "在手機設定中新增 eSIM 並掃描 QR Code 即可啟用，無需換 SIM 卡。",
        ],
      },
      {
        heading: "價錢及付款",
        body: [
          "所有方案以港幣（HKD）結算。",
          "支援 Visa、Mastercard、Apple Pay 及 Google Pay，付款由 Stripe 處理，我們不會看到或儲存完整的信用卡號碼。",
        ],
      },
      {
        heading: "支援及退款",
        body: [
          "eSIM 屬數碼產品，一經發出不設退款。",
          "如 eSIM 無法使用，請經 WhatsApp 或電郵聯絡我們。我們會協助排查，如確認 eSIM 有問題會安排補發。",
        ],
      },
      {
        heading: "聯絡我們",
        body: [`WhatsApp：${WA}（廣東話、普通話、英文）`, `電郵：${EMAIL}`],
      },
    ],
  },
  "zh-CN": {
    title: "关于 SIM uncle",
    back: "返回首页",
    intro: `SIM uncle（simuncle.com）是香港的旅游 eSIM 网上商店，由 ${SITE.legalName} 运营，${SITE.foundingDate} 年成立，为旅客提供覆盖 200+ 个国家及地区的 eSIM 流量套餐。`,
    sections: [
      {
        heading: "我们提供什么",
        body: [
          "单一国家、地区多国及全球 eSIM 流量套餐，设有不同天数及流量，也有无限流量套餐。",
          "所有套餐支持 4G 网络，部分支持 5G；现有 eSIM 流量不足时可购买加油包。",
        ],
      },
      {
        heading: "如何购买及使用",
        body: [
          "在网站选择目的地及套餐并完成付款，二维码会即时通过电子邮件送达。",
          "在手机设置中添加 eSIM 并扫描二维码即可启用，无需更换 SIM 卡。",
        ],
      },
      {
        heading: "价格及付款",
        body: [
          "所有套餐以港币（HKD）结算。",
          "支持 Visa、Mastercard、Apple Pay 及 Google Pay，付款由 Stripe 处理，我们不会看到或储存完整的信用卡号码。",
        ],
      },
      {
        heading: "支持及退款",
        body: [
          "eSIM 属于数字产品，一经发出不设退款。",
          "如 eSIM 无法使用，请通过 WhatsApp 或电子邮件联系我们。我们会协助排查，如确认 eSIM 有问题会安排补发。",
        ],
      },
      {
        heading: "联系我们",
        body: [`WhatsApp：${WA}（粤语、普通话、英文）`, `电子邮件：${EMAIL}`],
      },
    ],
  },
  en: {
    title: "About SIM uncle",
    back: "Back to home",
    intro: `SIM uncle (simuncle.com) is a Hong Kong online shop for travel eSIMs, run by ${SITE.legalName} and founded in ${SITE.foundingDate}. We sell eSIM data plans for 200+ countries and regions.`,
    sections: [
      {
        heading: "What we sell",
        body: [
          "Single-country, regional and global eSIM data plans in a range of durations and data sizes, including unlimited data plans.",
          "All plans work on 4G networks and some on 5G. If an eSIM is running low, you can buy a top-up plan for it.",
        ],
      },
      {
        heading: "How to buy and use",
        body: [
          "Choose a destination and plan on the site and pay. The QR code is emailed to you straight away.",
          "Add an eSIM in your phone settings and scan the QR code to activate it. No SIM card swap is needed.",
        ],
      },
      {
        heading: "Prices and payment",
        body: [
          "All plans are priced in Hong Kong dollars (HKD).",
          "We accept Visa, Mastercard, Apple Pay and Google Pay. Payments are processed by Stripe; we never see or store your full card number.",
        ],
      },
      {
        heading: "Support and refunds",
        body: [
          "eSIMs are digital products and are not refundable once issued.",
          "If your eSIM does not work, contact us by WhatsApp or email. We will help troubleshoot and, if the eSIM is found to be faulty, arrange a replacement.",
        ],
      },
      {
        heading: "Contact us",
        body: [
          `WhatsApp: ${WA} (Cantonese, Mandarin, English)`,
          `Email: ${EMAIL}`,
        ],
      },
    ],
  },
  ja: {
    title: "SIM uncleについて",
    back: "ホームに戻る",
    intro: `SIM uncle（simuncle.com）は、${SITE.legalName} が運営する香港の旅行用eSIMオンラインショップです。${SITE.foundingDate}年に設立され、世界200以上の国と地域に対応したeSIMデータプランを販売しています。`,
    sections: [
      {
        heading: "取り扱い商品",
        body: [
          "1か国用、複数国対応の地域プラン、グローバルプランを、さまざまな日数とデータ量でご用意しています。データ無制限プランもあります。",
          "すべてのプランが4Gに対応し、一部は5Gにも対応しています。データが足りなくなった場合は、追加プランを購入できます。",
        ],
      },
      {
        heading: "購入と利用の流れ",
        body: [
          "サイトで渡航先とプランを選んでお支払いいただくと、QRコードがすぐにメールで届きます。",
          "スマートフォンの設定でeSIMを追加し、QRコードを読み取ると有効化されます。SIMカードの差し替えは不要です。",
        ],
      },
      {
        heading: "料金とお支払い",
        body: [
          "すべてのプランは香港ドル（HKD）建てです。",
          "Visa、Mastercard、Apple Pay、Google Payをご利用いただけます。決済はStripeが処理し、当店がカード番号の全桁を閲覧・保存することはありません。",
        ],
      },
      {
        heading: "サポートと返金",
        body: [
          "eSIMはデジタル商品のため、発行後の返金はできません。",
          "eSIMが利用できない場合は、WhatsAppまたはメールでご連絡ください。原因の確認をお手伝いし、eSIMに不具合があると確認できた場合は再発行を手配します。",
        ],
      },
      {
        heading: "お問い合わせ",
        body: [`WhatsApp：${WA}（広東語・中国語・英語）`, `メール：${EMAIL}`],
      },
    ],
  },
  ko: {
    title: "SIM uncle 소개",
    back: "홈으로 돌아가기",
    intro: `SIM uncle(simuncle.com)은 ${SITE.legalName}이 운영하는 홍콩의 여행용 eSIM 온라인 스토어입니다. ${SITE.foundingDate}년에 설립되어 전 세계 200개 이상의 국가와 지역에서 사용할 수 있는 eSIM 데이터 요금제를 판매합니다.`,
    sections: [
      {
        heading: "판매 상품",
        body: [
          "단일 국가, 여러 국가를 지원하는 지역 요금제, 글로벌 요금제를 다양한 기간과 데이터 용량으로 제공합니다. 무제한 데이터 요금제도 있습니다.",
          "모든 요금제는 4G를 지원하며 일부는 5G도 지원합니다. 데이터가 부족하면 충전 요금제를 구매할 수 있습니다.",
        ],
      },
      {
        heading: "구매 및 사용 방법",
        body: [
          "사이트에서 여행지와 요금제를 선택하고 결제하면 QR 코드가 바로 이메일로 전송됩니다.",
          "휴대폰 설정에서 eSIM을 추가하고 QR 코드를 스캔하면 개통됩니다. SIM 카드를 교체할 필요가 없습니다.",
        ],
      },
      {
        heading: "가격 및 결제",
        body: [
          "모든 요금제는 홍콩 달러(HKD)로 결제됩니다.",
          "Visa, Mastercard, Apple Pay, Google Pay를 지원합니다. 결제는 Stripe에서 처리하며, 당사는 전체 카드 번호를 보거나 저장하지 않습니다.",
        ],
      },
      {
        heading: "지원 및 환불",
        body: [
          "eSIM은 디지털 상품으로, 발급 후에는 환불되지 않습니다.",
          "eSIM이 작동하지 않으면 WhatsApp 또는 이메일로 문의해 주세요. 문제 확인을 도와드리고, eSIM에 문제가 있는 것으로 확인되면 재발급해 드립니다.",
        ],
      },
      {
        heading: "문의하기",
        body: [`WhatsApp: ${WA} (광둥어, 중국어, 영어)`, `이메일: ${EMAIL}`],
      },
    ],
  },
  th: {
    title: "เกี่ยวกับ SIM uncle",
    back: "กลับหน้าแรก",
    intro: `SIM uncle (simuncle.com) เป็นร้านค้าออนไลน์ eSIM สำหรับท่องเที่ยวในฮ่องกง ดำเนินการโดย ${SITE.legalName} ก่อตั้งในปี ${SITE.foundingDate} จำหน่ายแพ็กเกจข้อมูล eSIM ครอบคลุมกว่า 200 ประเทศและภูมิภาค`,
    sections: [
      {
        heading: "สินค้าของเรา",
        body: [
          "แพ็กเกจ eSIM แบบประเทศเดียว แบบภูมิภาคหลายประเทศ และแบบทั่วโลก มีจำนวนวันและปริมาณข้อมูลให้เลือกหลากหลาย รวมถึงแพ็กเกจข้อมูลไม่จำกัด",
          "ทุกแพ็กเกจรองรับ 4G และบางแพ็กเกจรองรับ 5G หากข้อมูลใกล้หมด สามารถซื้อแพ็กเกจเติมข้อมูลได้",
        ],
      },
      {
        heading: "วิธีซื้อและใช้งาน",
        body: [
          "เลือกปลายทางและแพ็กเกจบนเว็บไซต์แล้วชำระเงิน QR Code จะส่งถึงอีเมลของคุณทันที",
          "เพิ่ม eSIM ในการตั้งค่าโทรศัพท์แล้วสแกน QR Code เพื่อเปิดใช้งาน ไม่ต้องเปลี่ยนซิมการ์ด",
        ],
      },
      {
        heading: "ราคาและการชำระเงิน",
        body: [
          "ทุกแพ็กเกจคิดราคาเป็นดอลลาร์ฮ่องกง (HKD)",
          "รองรับ Visa, Mastercard, Apple Pay และ Google Pay การชำระเงินดำเนินการโดย Stripe เราไม่เห็นและไม่เก็บหมายเลขบัตรเต็มของคุณ",
        ],
      },
      {
        heading: "การช่วยเหลือและการคืนเงิน",
        body: [
          "eSIM เป็นสินค้าดิจิทัล เมื่อออกแล้วไม่สามารถคืนเงินได้",
          "หาก eSIM ใช้งานไม่ได้ โปรดติดต่อเราทาง WhatsApp หรืออีเมล เราจะช่วยตรวจสอบปัญหา และหากยืนยันว่า eSIM มีปัญหา เราจะออก eSIM ใหม่ให้",
        ],
      },
      {
        heading: "ติดต่อเรา",
        body: [`WhatsApp: ${WA} (กวางตุ้ง จีนกลาง อังกฤษ)`, `อีเมล: ${EMAIL}`],
      },
    ],
  },
};
