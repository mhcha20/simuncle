import { useState } from "react";
import { toast } from "sonner";
import { PeriodPicker } from "@/components/PeriodPicker";
import { hongKongDay, monthsSince, type SourcePeriod } from "@shared/source";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { PARTNER_SHARE_PCT } from "@shared/source";

const hkd = (n: number) => `HK$${n.toLocaleString("en-HK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Admin: visits and paid orders per promo link (https://simuncle.com/?ref=xxx). */
export function SourceStatsCard() {
  const [period, setPeriod] = useState<SourcePeriod>("30d");
  const statsQuery = trpc.analytics.sourceStats.useQuery({ period }, { placeholderData: (prev) => prev });
  const rows = statsQuery.data ?? [];
  const firstDay = rows.reduce<string | null>((min, r) => (r.firstDay && (!min || r.firstDay < min) ? r.firstDay : min), null);
  const today = hongKongDay();
  const months = monthsSince(firstDay ?? today, today);
  const linkMutation = trpc.analytics.partnerLink.useMutation();

  async function copyPartnerLink(source: string, renew: boolean) {
    if (renew && !confirm(`換新 ${source} 嘅數據頁連結？舊連結會即刻用唔到。`)) return;
    try {
      const { path } = await linkMutation.mutateAsync({ source, renew });
      const url = `${window.location.origin}${path}`;
      try {
        await navigator.clipboard.writeText(url);
        toast.success(renew ? "已換新並複製連結" : "已複製數據頁連結");
      } catch {
        prompt("複製呢條連結：", url);
      }
    } catch {
      toast.error("攞唔到連結，請再試");
    }
  }

  return (
    <Card className="mb-6 shadow-sm">
      <CardContent className="pt-4 pb-4">
        <h2 className="font-semibold text-foreground">推廣連結</h2>
        <p className="text-xs text-muted-foreground mt-0.5 mb-3">
          連結格式：https://simuncle.com/?ref=名稱（例如 ?ref=milk）。客人經連結入嚟後 30 日內落單都計。
          「複製連結」係俾推廣嘅人睇自己數字嘅私人頁（唔使登入、睇唔到客人資料）；洩漏咗就撳「換新」。
          實收＝客人扣優惠碼後實際付款；利潤＝實收 − Stripe 手續費 − 供應商成本（按而家匯率）；退款嘅單唔計。* 表示部分手續費係估算。
        </p>
        <div className="mb-3">
          <PeriodPicker value={period} onChange={setPeriod} months={months} />
        </div>
        {statsQuery.isLoading ? (
          <p className="text-sm text-muted-foreground">載入中…</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">暫時未有人經推廣連結入嚟。</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b">
                  <th className="py-2 pr-4 font-medium">連結</th>
                  <th className="py-2 pr-4 font-medium text-right">瀏覽</th>
                  <th className="py-2 pr-4 font-medium text-right">已付款訂單</th>
                  <th className="py-2 pr-4 font-medium text-right">實收</th>
                  <th className="py-2 pr-4 font-medium text-right">利潤</th>
                  <th className="py-2 pr-4 font-medium text-right">對方應得 {PARTNER_SHARE_PCT}%</th>
                  <th className="py-2 pr-4 font-medium">最近訂單</th>
                  <th className="py-2 font-medium">對方數據頁</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.source} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium">?ref={r.source}</td>
                    <td className="py-2 pr-4 text-right">{r.visitsPeriod}</td>
                    <td className="py-2 pr-4 text-right">{r.paidOrdersPeriod}</td>
                    <td className="py-2 pr-4 text-right">{hkd(r.revenueHkdPeriod)}</td>
                    <td className="py-2 pr-4 text-right">
                      {hkd(r.profitHkdPeriod)}
                      {r.estimated ? <span title="部分手續費係估算">*</span> : null}
                    </td>
                    <td className="py-2 pr-4 text-right font-semibold">{hkd((r.profitHkdPeriod * PARTNER_SHARE_PCT) / 100)}</td>
                    <td className="py-2 pr-4 text-muted-foreground">
                      {r.lastOrderAt ? new Date(r.lastOrderAt).toLocaleDateString("zh-HK") : "—"}
                    </td>
                    <td className="py-2 whitespace-nowrap">
                      <button className="text-primary hover:underline mr-3" onClick={() => copyPartnerLink(r.source, false)}>
                        複製連結
                      </button>
                      <button className="text-muted-foreground hover:underline" onClick={() => copyPartnerLink(r.source, true)}>
                        換新
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
