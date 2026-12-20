/**
 * Numbers per promo link (?ref=xxx): visits, paid orders, takings and profit.
 *
 * Profit of an order = what the customer actually paid (after any promo code)
 *   − Stripe's fee − the supplier's cost (product cost in USD × quantity × hkd_rate).
 * The amount paid and the fee come from Stripe; when Stripe can't be asked they are
 * estimated from the list price and Stripe's Hong Kong card rate.
 */
import type Stripe from "stripe";
import { getPaidSourceOrders, getSetting, getSourceVisitTotals } from "./db";

/** Stripe Hong Kong card pricing, used only when the real fee is unavailable. */
export const ESTIMATED_FEE_PCT = 0.034;
export const ESTIMATED_FEE_FIXED_HKD = 2.35;

export interface PaidFigures {
  paidHkd: number;
  feeHkd: number;
  estimated: boolean;
}

export function estimatePaid(listHkd: number): PaidFigures {
  return { paidHkd: listHkd, feeHkd: listHkd * ESTIMATED_FEE_PCT + ESTIMATED_FEE_FIXED_HKD, estimated: true };
}

/** Supplier cost in HKD from the product snapshot saved on the order. */
export function orderCostHkd(productData: unknown, quantity: number, hkdRate: number): number {
  const priceUsd = parseFloat(String((productData as { price?: unknown } | null)?.price ?? 0));
  return Number.isFinite(priceUsd) ? priceUsd * Math.max(1, quantity) * hkdRate : 0;
}

/**
 * Amount paid and fee for one order from its Checkout Session. A session can pay for
 * several orders (batch checkout), so the figures are split by the order's share of
 * the session's list total.
 */
export function figuresFromSession(session: Stripe.Checkout.Session, orderListHkd: number): PaidFigures | null {
  if (session.payment_status !== "paid" || session.amount_total == null) return null;
  const subtotal = session.amount_subtotal ?? session.amount_total;
  const share = subtotal > 0 ? Math.min(1, (orderListHkd * 100) / subtotal) : 1;
  const paidHkd = (session.amount_total / 100) * share;
  const pi = session.payment_intent;
  const charge = pi && typeof pi === "object" ? pi.latest_charge : null;
  const bt = charge && typeof charge === "object" ? charge.balance_transaction : null;
  if (bt && typeof bt === "object" && bt.amount > 0) {
    // The balance transaction may be in another currency: use the fee's share of the charge.
    return { paidHkd, feeHkd: paidHkd * (bt.fee / bt.amount), estimated: false };
  }
  return { paidHkd, feeHkd: paidHkd * ESTIMATED_FEE_PCT + ESTIMATED_FEE_FIXED_HKD * share, estimated: true };
}

// A paid order's figures never change (refunds drop the order from the list), so keep them.
const paidCache = new Map<number, PaidFigures>();

async function paidFigures(order: { id: number; totalAmount: string; stripeSessionId: string | null }): Promise<PaidFigures> {
  const listHkd = parseFloat(order.totalAmount) || 0;
  const cached = paidCache.get(order.id);
  if (cached) return cached;
  if (order.stripeSessionId) {
    try {
      const { stripe } = await import("./stripe");
      const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId, {
        expand: ["payment_intent.latest_charge.balance_transaction"],
      });
      const figures = figuresFromSession(session, listHkd);
      if (figures) {
        if (!figures.estimated) paidCache.set(order.id, figures);
        return figures;
      }
    } catch (err) {
      console.warn(`[SourceStats] Stripe lookup failed for order ${order.id}:`, (err as Error).message);
    }
  }
  return estimatePaid(listHkd);
}

export interface SourceStat {
  source: string;
  visits: number;
  visits30d: number;
  paidOrders: number;
  paidOrders30d: number;
  /** What customers actually paid, after promo codes. */
  revenueHkd: number;
  revenueHkd30d: number;
  profitHkd: number;
  profitHkd30d: number;
  /** True when some fee or amount had to be estimated. */
  estimated: boolean;
  lastOrderAt: Date | null;
}

/** Stats per promo link, busiest first. `since30d` is a Hong Kong day (YYYY-MM-DD). */
export async function getSourceStats(since30d: string, onlySource?: string): Promise<SourceStat[]> {
  const [visitRows, orderRows, hkdRateSetting] = await Promise.all([
    getSourceVisitTotals(since30d, onlySource),
    getPaidSourceOrders(onlySource),
    getSetting("hkd_rate"),
  ]);
  const hkdRate = parseFloat(hkdRateSetting ?? "") || 7.8;
  const since30dAt = new Date(`${since30d}T00:00:00+08:00`).getTime();

  const stats = new Map<string, SourceStat>();
  const get = (source: string) => {
    let s = stats.get(source);
    if (!s) {
      s = {
        source, visits: 0, visits30d: 0, paidOrders: 0, paidOrders30d: 0, revenueHkd: 0, revenueHkd30d: 0,
        profitHkd: 0, profitHkd30d: 0, estimated: false, lastOrderAt: null,
      };
      stats.set(source, s);
    }
    return s;
  };
  for (const r of visitRows) Object.assign(get(r.source), { visits: r.visits, visits30d: r.visits30d });

  const figures = await Promise.all(orderRows.map((o) => paidFigures(o)));
  orderRows.forEach((o, i) => {
    if (!o.source) return;
    const s = get(o.source);
    const f = figures[i];
    const profit = f.paidHkd - f.feeHkd - orderCostHkd(o.productData, o.quantity, hkdRate);
    const recent = new Date(o.createdAt).getTime() >= since30dAt;
    s.paidOrders += 1;
    s.revenueHkd += f.paidHkd;
    s.profitHkd += profit;
    if (recent) {
      s.paidOrders30d += 1;
      s.revenueHkd30d += f.paidHkd;
      s.profitHkd30d += profit;
    }
    if (f.estimated) s.estimated = true;
    if (!s.lastOrderAt || new Date(o.createdAt) > s.lastOrderAt) s.lastOrderAt = new Date(o.createdAt);
  });

  const round = (n: number) => Math.round(n * 100) / 100;
  return [...stats.values()]
    .map((s) => ({
      ...s,
      revenueHkd: round(s.revenueHkd),
      revenueHkd30d: round(s.revenueHkd30d),
      profitHkd: round(s.profitHkd),
      profitHkd30d: round(s.profitHkd30d),
    }))
    .sort((a, b) => b.paidOrders - a.paidOrders || b.visits - a.visits);
}
