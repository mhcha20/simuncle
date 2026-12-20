import type { SourcePeriod } from "@shared/source";

const QUICK: { value: SourcePeriod; label: string }[] = [
  { value: "7d", label: "過去 7 日" },
  { value: "30d", label: "過去 30 日" },
  { value: "thisMonth", label: "今個月" },
  { value: "lastMonth", label: "上個月" },
  { value: "all", label: "總共" },
];

/** "2026-12" → "2026年12月" */
export const monthLabel = (ym: string) => `${ym.slice(0, 4)}年${Number(ym.slice(5, 7))}月`;

/** Promo stats period: quick buttons plus a month list (months: YYYY-MM, newest first). */
export function PeriodPicker({ value, onChange, months }: { value: string; onChange: (p: SourcePeriod) => void; months: string[] }) {
  const chip = (on: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold border-2 transition-colors ${
      on ? "bg-primary text-white border-primary" : "bg-white text-foreground border-border hover:border-primary/40"
    }`;
  const monthValue = value.startsWith("m:") ? value : "";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {QUICK.map((q) => (
        <button key={q.value} type="button" className={chip(value === q.value)} onClick={() => onChange(q.value)}>
          {q.label}
        </button>
      ))}
      {months.length > 0 && (
        <select
          className={`${chip(!!monthValue)} appearance-none pr-4`}
          value={monthValue}
          onChange={(e) => e.target.value && onChange(e.target.value as SourcePeriod)}
        >
          <option value="">揀月份…</option>
          {months.map((m) => (
            <option key={m} value={`m:${m}`}>{monthLabel(m)}</option>
          ))}
        </select>
      )}
    </div>
  );
}
