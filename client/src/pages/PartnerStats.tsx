import { useEffect } from "react";
import { useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";

/** A promo partner's private numbers: /partner/<source>?key=... (no login, no customer details). */
export default function PartnerStats() {
  const params = useParams<{ source: string }>();
  const source = params.source ?? "";
  const key = new URLSearchParams(window.location.search).get("key") ?? "";
  const statsQuery = trpc.analytics.partnerStats.useQuery({ source, key }, { enabled: !!key, retry: false });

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
            <Section title="最近 30 日" visits={s.visits30d} orders={s.paidOrders30d} revenue={s.revenueHkd30d} />
            <Section title="總共" visits={s.visits} orders={s.paidOrders} revenue={s.revenueHkd} />
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
              「瀏覽」係經你條連結入嚟嘅次數；「已付款訂單」係嗰啲客人 30 日內喺網站付款嘅訂單。數字會即時更新，重新整理頁面就睇到最新。
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Section({ title, visits, orders, revenue }: { title: string; visits: number; orders: number; revenue: number }) {
  return (
    <div className="mb-5">
      <h2 className="font-semibold text-foreground mb-2">{title}</h2>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="瀏覽" value={visits.toLocaleString()} />
        <Stat label="已付款訂單" value={orders.toLocaleString()} />
        <Stat label="營業額" value={`HK$${revenue.toLocaleString()}`} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="py-4 px-3 text-center">
        <div className="text-xl sm:text-2xl font-bold text-primary">{value}</div>
        <div className="text-sm text-muted-foreground mt-1">{label}</div>
      </CardContent>
    </Card>
  );
}
