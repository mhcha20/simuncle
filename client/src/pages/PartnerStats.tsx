import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { PeriodPicker, monthLabel } from "@/components/PeriodPicker";
import type { SourcePeriod } from "@shared/source";

/** A promo partner's private numbers: /partner/<source>?key=... (no login, no customer details). */
export default function PartnerStats() {
  const params = useParams<{ source: string }>();
  const source = params.source ?? "";
  const key = new URLSearchParams(window.location.search).get("key") ?? "";
  const [period, setPeriod] = useState<SourcePeriod>("30d");
  const statsQuery = trpc.analytics.partnerStats.useQuery(
    { source, key, period },
    { enabled: !!key, retry: false, placeholderData: (prev) => prev },
  );

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    const oldTitle = document.title;
    document.title = "推廣數據 | SIM uncle";
    return () => {
      document.head.removeChild(meta);
      document.title = oldTitle;
    };
  }, []);

  const link = `https://simuncle.com/?ref=${source}`;
  const s = statsQuery.data;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl py-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">推廣數據</h1>
        <p className="text-muted-foreground mb-6">
          你嘅推廣連結：<span className="font-medium text-foreground break-all">{link}</span>
        </p>

        {!key || statsQuery.isError ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              連結無效或者已經更新，請向 SIM uncle 索取最新連結。
            </CardContent>
          </Card>
        ) : !s ? (
          <p className="text-muted-foreground">載入中…</p>
        ) : (
          <>
            <div className="mb-4">
              <PeriodPicker value={period} onChange={setPeriod} months={s.months} />
            </div>
            <div className={statsQuery.isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
              <Section
                title={periodTitle(s.period, s.from, s.to)}
                visits={s.visitsPeriod}
                orders={s.paidOrdersPeriod}
                revenue={s.revenueHkdPeriod}
                profit={s.profitHkdPeriod}
                sharePct={s.sharePct}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
              「瀏覽」係經你條連結入嚟嘅次數；「已付款訂單」係嗰啲客人經你條連結入嚟後 30 日內喺網站付款嘅訂單（按付款日子計入所揀時段）；「營業額」係客人扣優惠碼後實際付款；「利潤」係營業額扣除 Stripe 手續費同 eSIM 成本；退款嘅單唔計。數字會即時更新，重新整理頁面就睇到最新。
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/** "2026-12-14" → "14/12" */
const dm = (day: string) => `${Number(day.slice(8, 10))}/${Number(day.slice(5, 7))}`;

function periodTitle(period: string, from: string, to: string): string {
  if (period === "all") return "總共";
  if (period.startsWith("m:")) return monthLabel(period.slice(2));
  const name = period === "7d" ? "過去 7 日" : period === "thisMonth" ? "今個月" : period === "lastMonth" ? "上個月" : "過去 30 日";
  return `${name}（${dm(from)} – ${dm(to)}）`;
}

const hkd = (n: number) => `HK$${n.toLocaleString("en-HK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Section({ title, visits, orders, revenue, profit, sharePct }: {
  title: string; visits: number; orders: number; revenue: number; profit: number; sharePct: number;
}) {
  return (
    <div className="mb-6">
      <h2 className="font-semibold text-foreground mb-2">{title}</h2>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Stat label="瀏覽" value={visits.toLocaleString()} />
        <Stat label="已付款訂單" value={orders.toLocaleString()} />
        <Stat label="營業額" value={hkd(revenue)} />
        <Stat label="利潤" value={hkd(profit)} />
        <div className="col-span-2">
          <Stat label={`你應得（利潤 ${sharePct}%）`} value={hkd((profit * sharePct) / 100)} highlight />
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Card className={highlight ? "border-2 border-[#ea622a] bg-[#ea622a]/10 h-full" : "h-full"}>
      <CardContent className="py-4 px-1 sm:px-3 text-center">
        <div className={`${highlight ? "text-xl text-[#ea622a]" : "text-base text-primary"} sm:text-2xl font-bold whitespace-nowrap`}>{value}</div>
        <div className="text-sm text-muted-foreground mt-1">{label}</div>
      </CardContent>
    </Card>
  );
}
