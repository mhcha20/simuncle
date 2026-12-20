# SIM uncle（eSIM 叔叔，simuncle）

給日後 AI 嘅項目背景。用戶用廣東話溝通，回覆用繁體廣東話；用戶唔係寫程式嘅人。所有網站一覽：`docs/ALL_SITES.md`。

**呢個係真網店（simuncle.com，Stripe 正式收款）。改動前要小心，部署前要 `pnpm check`、`pnpm test`、`pnpm build` 全過。**

## 接手先讀
- `README.md`：技術、指令、目錄。
- `DEPLOY.md`：由 Manus 搬到 Railway 嘅步驟同決定（固定出口 IP、VAPID、舊會員對返帳戶）。
- `docs/OPERATIONS.md`：日常營運（卡單點處理、退款、排程、備份、密鑰）。
- `docs/functional-spec.md`、`docs/architecture.md`、`docs/retry-strategy.md`、`docs/locking-design.md`、`docs/TGT-API-2.0-notes.md`、`docs/tgt-api-notes.md`、`docs/vizlync-api-v1.3.txt`。

## 係咩
六語言（繁中／簡中／English／日本語／한국어／ไทย）全球 eSIM 網店：目的地搜尋、Stripe 付款（購物車）、**Vizlync／TGT 供應商自動履約**、會員訂單／用量／增購（top-up）、推薦佣金、部落格＋AI 翻譯＋SEO 文章、AI 客服、推播、管理後台（訂單、產品、文章、SEO、推薦、公告、設定）。
React 19＋Vite＋Tailwind 4、Express＋tRPC 11、Drizzle＋MySQL、Stripe、Resend、Cloudflare R2。

## 部署
- Railway project `simuncle`（id `5336f6fd-e929-430e-8215-c63dc297bce6`），service `simuncle`（`51376ed0-78ab-437f-9e88-32d2f093fadb`）＋`MySQL`，環境 `production`（`c2f667f5-e7da-489f-8430-b20afe7e88bb`）。
- **部署 branch：`main`**。網址 https://simuncle.com （＋www），Railway 網址 simuncle-production.up.railway.app（port 8080）。
- `railway.json`：build `pnpm install --frozen-lockfile && pnpm build`，pre-deploy `node dist/db-setup.js`（自動 migration），start `pnpm start`，healthcheck `/sitemap.xml`，**只可 1 個 replica**（排程同 TGT token cache 喺單一 process）。
- 排程：`SCHEDULER_JOBS` 揀開邊啲工作（改呢個 variable 會重新部署）。
- AI：有 `ANTHROPIC_API_KEY` 就 **Claude 先**（2026-11-17 起，模型 `LLM_MODEL` 係 claude- 先用，否則 `claude-sonnet-5-5`）；Claude 用唔到（冇餘額、key 錯、429、5xx）先轉 `LLM_PROVIDER`／`LLM_MODEL`／`LLM_API_KEY`／`XAI_API_KEY` 嗰條路（有 `XAI_API_KEY` 就 Grok）。
- Variables（只記名稱）：`DATABASE_URL`、`JWT_SECRET`、`PUBLIC_URL`、`OWNER_EMAIL`、`ADMIN_EMAILS`、`GOOGLE_CLIENT_ID／SECRET`、`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`、`RESEND_API_KEY`、`S3_*`（R2）、`TGT_ACCOUNT_ID`、`TGT_SECRET`、`TGT_API_BASE_URL`、`VIZLYNC_API_KEY`、`VIZLYNC_PARTNER_ID`、`SORO_*`、`SE_RANKING_*`、`INDEXNOW_KEY`、`VAPID_*`、`VITE_VAPID_PUBLIC_KEY`、`LLM_*`、`XAI_API_KEY`、`SCHEDULER_JOBS`、`ORDER_ID_FLOOR`、`RETRANSLATE_MISSING`。
- TGT／Vizlync 有 **IP 白名單**（Railway Static Outbound IP），換 service／region 會斷供應商連線。

## 注意
- repo **公開**：客人資料、資料庫匯出、密鑰一律唔入 repo。
- `JWT_SECRET` 一改全部人要重新登入；VAPID key 一改推播訂閱全部失效。

## 修改歷史（摘要，52 個 commit）
- 09-29：由 Manus 匯出源碼 → R2 儲存、Google＋電郵連結登入、內建排程、換走 Manus LLM／通知 → Railway 部署。
- 09-30–10-01：私隱政策、自動 db-setup、排程子集、Vizlync 遲到 eSIM 跟進、TGT callback 遺失補救、增購、AI 客服接店舖資料、退款＋退款電郵、Service worker v6、營運指南。
- 10-03：文章 AI 翻譯（伺服器背景＋進度）、Vizlync 下架同步、同步紀錄分開。
- 10-30–11-01：產品同步改每週一、低用量提醒包 TGT、favicon、細 bundle、品牌色（藍 #0b6bbd／橙 #ea622a）、手機 UX、目的地相片、短計劃名、安裝教學圖搬入網站。
- 11-03–11-04：搜尋逐字、大數據計劃行、AI 用 output_config.format、Grok、補譯最新文章。
- 12-14：**俾 AI 爬蟲睇得到內容**。伺服器喺送出嘅 HTML 入面直接寫埋頁面文字同 JSON-LD（主頁、`/products`、`/esim/*`、`/products/*`、`/blog`、`/blog/*`、`/how-to-install`），因為大部分 AI 爬蟲唔行 JavaScript，以前只見到空殼。`server/seoContent.ts` 砌文字（純函數，有測試），`server/seoPage.ts` 攞資料（10 分鐘快取、2 秒超時、出錯就照舊送空殼）。目的地資料搬去 `shared/destinations.ts`、主頁 FAQ 搬去 `shared/siteFacts.ts`，前後端共用。React 載入後會取代 `#root` 入面嘅文字，並移除伺服器嗰份 JSON-LD（`data-ssr-jsonld`），避免重複。robots.txt 嘅 sitemap 改返無 www。
- 12-14（第二輪）：伺服器內容改用網頁同一套中文短名（`server/seoNames.ts`，例如「日本 7天 5GB」）；主頁目的地加「由 HK$X 起」；新增 `/about`（六語言，`shared/aboutContent.ts`，公司名 Simuncle.com、電郵 support@simuncle.com）；主頁顯示 FAQ（六語言，`shared/siteFacts.ts`）；每個目的地頁尾加三條通用 FAQ（`shared/destinations.ts` 嘅 `destinationFaqs`）；文章頁伺服器內容加作者、日期同相關目的地連結；網址 `?lang=xx` 會切換語言（唔會儲存），伺服器內容只喺繁中先輸出；`llms.txt`／`llms-full.txt` 刪走會過時嘅價錢數字；`.github/workflows/check.yml` 每次 push 跑 check／test／build。**退款政策（店主 12-14 定）：eSIM 一經發出不設退款；確認有問題會補發。** About 頁同 `llms-full.txt` 已照寫，日後寫任何對客文字都要跟呢條。
- 12-14（第三輪）：伺服器內容加英文版。普通網址出繁中，`?lang=en` 出英文（內文、方案名、國家名、title／description、`<html lang>`、canonical 都跟語言），兩個版本用 `<link rel="alternate" hreflang>` 同頁尾連結互相指向；文章冇英文版就唔出英文內容亦唔宣稱有。其他語言（`?lang=ja` 等）仍然送空殼由前端顯示。字眼集中喺 `server/seoContent.ts` 嘅 `T`，要加語言就加一欄。
- 12-14（第四輪）：伺服器內容六種語言齊。`?lang=zh-CN`／`en`／`ja`／`ko`／`th` 各自輸出該語言嘅內文、方案名、國家名、title、description、`<html lang>` 同 canonical，六個版本用 hreflang 同頁尾連結互相指向。字眼搬咗去 `server/seoWords.ts`（`Words` interface 保證每種語言齊全，漏咗 `pnpm check` 會報錯）。目的地嘅通用 FAQ 同通用賣點有六語言（`shared/destinations.ts`）；某目的地冇該語言嘅專屬 FAQ 時只顯示通用嗰三條，唔會混英文。文章只會宣稱佢有標題嘅語言版本。
- 12-14（Soro）：Soro embed 由 12-02 起改咗格式（`var SORO_FIRST_PAGE = {page,totalPages,articles}`，分頁，最新喺第 1 頁），舊碼搵 `SORO_ARTICLES` 搵唔到，文章停咗同步。`extractSoroArticles` 而家兩種都讀，讀唔到會喺 log 印樣本（唔印 token）。每次同步最多補 5 篇（3 分鐘內）；伺服器開機 2 分鐘後亦會同步一次（`runOnStart`）。
- 12-14（Soro token）：SEO 機會報告用嘅 Soro 登入 token（Supabase refresh token）每用一次就換新，以前新 token 只放記憶體，重新部署就用返 Railway 舊嗰個 → `refresh_token_already_used`。修正：新 token 存入 `site_settings` 嘅 `private_soro_refresh_token`（`private_` 開頭嘅 key 唔會經公開 settings API 送出）；資料庫嗰個失效先試 `SORO_REFRESH_TOKEN`；`SORO_REFRESH_TOKEN` 可以直接貼瀏覽器 Soro 登入 cookie（`sb-afocirmbqdxnkyescnev-auth-token`，`base64-…`，分 .0／.1 就兩段駁埋貼）；唔再喺 log 印 token。
- 12-14（速度）：Soro Site Speed 56／Lighthouse 手機 48（LCP 7.8s、TBT 1.1s，第三方 Google 碼塞 870ms）。GTM（GTM-N4C2SQF6）同 Google Ads tag（AW-18236820850）改為頁面 load 後 2.5 秒或者第一次撳／碌／打字先載入（`client/index.html`；`gtag`／`dataLayer` 一開頭已定義，之前推嘅事件會排隊）；主頁大圖同開機 logo 改用 repo 內細檔（`client/public/img/hero-1920.webp` 91KB、`splash-logo-520.webp` 43KB，原本 manus-storage 116KB／74KB）；`client/public/destinations/*.webp` 縮細重壓（615KB→352KB）。
- 12-14（速度二）：首頁程式拆細。之前 React 本身被打包入 framer-motion 嗰個檔，所以每頁都要先下載成個動畫庫先開到；而家 React 自己一個檔（`vite.config.ts`），@radix-ui 唔再夾埋一大個檔。首頁嘅動畫改用 CSS（`index.css` 嘅 `anim-rise`／`anim-pop`），首頁唔再用 framer-motion。簡→繁字典（約 230KB）改為背景載入（`client/src/lib/zhConvert.ts`、`zhS2HKConverter.ts`）：載入前名稱照原文顯示，載入後 `LanguageProvider` 重新顯示；伺服器直接用 `toTraditionalHK`。`articles.list` 唔再送全文（三篇文章由約 240KB 減到幾 KB）；首頁「大數據之選」等頁面載入完先攞資料。首頁一開要下載嘅程式由約 1.33MB 減到 0.94MB（未壓縮）。試過喺伺服器先畫首頁大圖、同埋 modulepreload 頁面檔，量度冇改善，冇採用。
- 12-19（目的地頁）：店主要求。目的地頁（`/esim/*`）暫時收起「大數據之選」（價錢太高、放頂部嚇親人；首頁同 `/products` 嗰行都收埋（`Products.tsx` `showBigData = false`），`client/src/lib/bigDataPlans.ts` 保留，日後想放返可以用）；預設排序改做「推薦（常見行程）」（`products.list` `sortBy: "recommended"`：5–10 天先、再 3–15 天、其他最後，每組由平到貴），唔再一開就係一日方案；方案卡上面嘅國家標籤字放大（目的地頁、方案頁、首頁）。
- 12-19（加入主畫面提示）：店主要求拎走「加入主畫面」彈出提示（`App.tsx` 唔再用 `PWAInstallBanner`，元件檔保留）。
- 12-19（NEW10）：店主決定新用戶唔再有九折。首頁頂部、方案頁同購物車嘅「NEW10 享9折」提示全部拎走。**優惠碼本身喺 Stripe 設定**（結帳 `allow_promotion_codes: true`），要喺 Stripe 停用先真係用唔到。
- 12-19（推薦計劃）：店主要求暫停推薦計劃。開關喺 `shared/features.ts` `REFERRAL_PROGRAM_ON = false`：首頁推薦區、選單連結、方案頁同購物車嘅推薦碼欄收埋，`/referral` 轉去首頁，伺服器結帳唔理推薦碼（冇折扣、冇新佣金）；後台推薦頁同已賺佣金不變。改返 `true` 就重開。
- 12-19（篩選欄）：店主話目的地頁篩選唔夠顯眼。篩選欄改做白色卡（陰影、較大掣）；揀咗嘅篩選變品牌藍色（`FILTER_ON`），「清除」用橙色；電腦版碌落去時篩選欄會黐住喺選單下面（`sm:sticky`）；手機版天數同數據量一行兩個、排序一行。
- 12-20（常見日數）：店主要求每個地方預設出合理日數。`shared/tripLength.ts`：鄰近亞洲（日韓台中港澳星馬泰越菲印尼等）3–7 天、其他亞洲同中東 5–10 天、歐美澳非等長途 7–15 天；地區多國：亞洲 5–10、歐洲 10–20、全球 10–30；揀幾個國家就取較長；冇揀 5–10。`recommended` 排序（`server/db.ts`）：範圍內先 → 稍長（至兩倍）→ 較短 → 好長，每組由平到貴。`/products` 而家預設都係「推薦（常見行程）」（網址 `?sort=price_asc` 等照用）；目的地頁按地方用對應日數。
- 12-20（方案卡字體）：店主要求方案名同國家標籤再大啲。方案卡標題改 `text-lg font-bold`（之前 `text-sm`），國家標籤 `text-base font-semibold`（目的地頁、方案頁、首頁）。
- 12-20（方案頁搜尋）：店主要求 `/products` 頂部搜尋框同熱門國家掣再大啲。搜尋框高 h-14、字 `text-lg`；國家掣 `text-base font-semibold`、國旗放大；下拉選項字 `text-base`。
- 12-20（推廣連結）：店主要求為邱小姐（Milk）整專屬連結 `https://simuncle.com/?ref=milk`，配 Stripe 優惠碼 `MILKDISCOUNT`（九折、新舊客都用得，coupon `wIwxJr76` 改名「9折優惠」；NEW10 要店主自己喺 Stripe Archive）。任何 `?ref=名稱`（1–32 個英文字母／數字／-／_，自動轉細楷，`shared/source.ts`）都得：瀏覽器記住 30 日（`client/src/lib/source.ts`），每個分頁只計一次瀏覽（`analytics.recordSourceVisit` → 新表 `source_visits`，按香港日子）；落單時 `source` 寫入 `orders.source` 同 Stripe metadata（migration `0026`）；重試付款沿用舊單來源。後台「訂單管理」頂部「推廣連結」表（`analytics.sourceStats`）：瀏覽、已付款訂單、營業額。
- 12-20（推廣數據頁）：推廣嘅人可以自己睇數字，唔使登入：`/partner/<名稱>?key=…`（`client/src/pages/PartnerStats.tsx`，noindex）只顯示該連結 30 日同總共嘅瀏覽、已付款訂單、營業額，冇客人資料。key 由 `JWT_SECRET`＋名稱＋版本號 HMAC 計出（`server/partnerKey.ts`，唔儲存）；後台「推廣連結」表「複製連結」攞連結（`analytics.partnerLink`），「換新」將版本號加一（`site_settings` `private_partner_version_<名稱>`），舊連結即失效。改 `JWT_SECRET` 會令全部數據頁連結失效。
- 12-20（推廣利潤）：店主同推廣嘅人利潤五五分（`shared/source.ts` `PARTNER_SHARE_PCT = 50`）。`server/sourceStats.ts` 計每條推廣連結：實收（客人扣優惠碼後實際付款，由 Stripe Checkout Session `amount_total` 攞）− Stripe 手續費（session → payment_intent → latest_charge → balance_transaction 嘅 fee；攞唔到就用 3.4%＋HK$2.35 估，後台標 *）− 供應商成本（訂單 `productData.price` USD × 數量 × 而家 `hkd_rate`）；退款單唔計；一個 session 付幾張單就按比例分。已付款訂單嘅 Stripe 數字放記憶體快取。後台「推廣連結」表加「實收／利潤／對方應得 50%」；推廣數據頁加「利潤」同「你應得」（橙色）。
- 12-20（幫你揀好咗）：朋友話網站太多嘢揀。目的地頁（`/esim/*`）頂部顯示三個預先揀好嘅方案（`client/src/components/TopPicks.tsx`，`products.topPicks`，10 分鐘快取）：「🔥 最多人揀」（網站自己訂單 ≥2 張先用，否則「⭐ 推薦」＝常見日數入面中用量最平）、「💰 最抵」（日數唔少過推薦、每日 ≥0.4GB、比推薦平）、「📶 大數據／♾️ 無限」；揀法喺 `shared/topPicks.ts`（純函數，有測試；國家頁只揀該國方案、地區頁優先揀 ≥5 國兼名有地區字嘅方案）。其餘方案收埋喺「睇晒全部 N 個方案」（冇推薦先直接打開）。方案卡簡化：拎走網絡格、加一句「適合邊個」（`client/src/lib/pickWords.ts` `planFit`，六語言），`/products` 卡只剩「立即購買」一個掣（購物車喺詳情頁）。修正方案名將「10Mbps」當 10MB 嘅問題（`(?!ps)`）。已知：亞洲地區頁嘅全部方案列表會混埋歐洲方案（供應商標錯地區，舊問題）。
- 12-20（方案頁揀好咗）：`/products` 揀咗一個國家（冇搜尋字、冇其他篩選、第一頁）時，頂部都出「幫你揀好咗」三個方案（`TopPicks` 帶 `country`；`products.topPicks` 接受 `destination` 或者 `country`（兩個英文字母），國家用 `tripDaysForCountry` 日數），下面全部方案照常顯示唔收埋。
- 12-20（WhatsApp 掣）：右下角「WhatsApp 客服」連結壞咗（後台設定 `whatsapp_number` 係「+85298885159」，程式再加 852 變咗 `wa.me/85285298885159`，WhatsApp 話號碼無效）。`WhatsAppButton.tsx` 改為：8 個數字先加 852，長過 8 位當已經有國家碼。
- 12-20（推廣數據揀時段）：推廣數據頁同後台「推廣連結」表可以揀時段：過去 7 日、過去 30 日（預設）、今個月、上個月、總共，或者「揀月份…」（由第一次有瀏覽／訂單嗰個月起）。`shared/source.ts` `periodRange`／`monthsSince`（香港日子，有測試 `server/sourcePeriod.test.ts`），`analytics.partnerStats`／`sourceStats` 收 `period`；按鈕喺 `client/src/components/PeriodPicker.tsx`。訂單按付款（落單）日子計入時段。
