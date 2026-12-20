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
import { hongKongDay } from "@shared/source";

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
  /** Figures for the chosen period (see shared/source.ts periodRange). */
  visitsPeriod: number;
  paidOrders: number;
  paidOrdersPeriod: number;
  /** What customers actually paid, after promo codes. */
  revenueHkd: number;
  revenueHkdPeriod: number;
  profitHkd: number;
  profitHkdPeriod: number;
  /** True when some fee or amount had to be estimated. */
  estimated: boolean;
  lastOrderAt: Date | null;
  /** First Hong Kong day with a visit or order. */
  firstDay: string | null;
}

/** Stats per promo link, busiest first. `range` is Hong Kong days (YYYY-MM-DD), inclusive. */
export async function getSourceStats(range: { from: string; to: string }, onlySource?: string): Promise<SourceStat[]> {
  const [visitRows, orderRows, hkdRateSetting] = await Promise.all([
    getSourceVisitTotals(range, onlySource),
    getPaidSourceOrders(onlySource),
    getSetting("hkd_rate"),
  ]);
  const hkdRate = parseFloat(hkdRateSetting ?? "") || 7.8;

  const stats = new Map<string, SourceStat>();
  const get = (source: string) => {
    let s = stats.get(source);
    if (!s) {
      s = {
        source, visits: 0, visitsPeriod: 0, paidOrders: 0, paidOrdersPeriod: 0, revenueHkd: 0, revenueHkdPeriod: 0,
        profitHkd: 0, profitHkdPeriod: 0, estimated: false, lastOrderAt: null, firstDay: null,
      };
      stats.set(source, s);
    }
    return s;
  };
  for (const r of visitRows) Object.assign(get(r.source), { visits: r.visits, visitsPeriod: r.visitsPeriod, firstDay: r.firstDay });

  const figures = await Promise.all(orderRows.map((o) => paidFigures(o)));
  orderRows.forEach((o, i) => {
    if (!o.source) return;
    const s = get(o.source);
    const f = figures[i];
    const profit = f.paidHkd - f.feeHkd - orderCostHkd(o.productData, o.quantity, hkdRate);
    const day = hongKongDay(new Date(o.createdAt));
    const recent = day >= range.from && day <= range.to;
    if (!s.firstDay || day < s.firstDay) s.firstDay = day;
    s.paidOrders += 1;
    s.revenueHkd += f.paidHkd;
    s.profitHkd += profit;
    if (recent) {
      s.paidOrdersPeriod += 1;
      s.revenueHkdPeriod += f.paidHkd;
      s.profitHkdPeriod += profit;
    }
    if (f.estimated) s.estimated = true;
    if (!s.lastOrderAt || new Date(o.createdAt) > s.lastOrderAt) s.lastOrderAt = new Date(o.createdAt);
  });

  const round = (n: number) => Math.round(n * 100) / 100;
  return [...stats.values()]
    .map((s) => ({
      ...s,
      revenueHkd: round(s.revenueHkd),
      revenueHkdPeriod: round(s.revenueHkdPeriod),
      profitHkd: round(s.profitHkd),
      profitHkdPeriod: round(s.profitHkdPeriod),
    }))
    .sort((a, b) => b.paidOrders - a.paidOrders || b.visits - a.visits);
}
