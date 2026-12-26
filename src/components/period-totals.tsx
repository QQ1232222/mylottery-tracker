import { ProfitText } from "@/components/profit-text";
import type { BetTotals } from "@/lib/calculate-bet-totals";
import { formatAmount } from "@/lib/format-amount";

/** 區間小計：手機 2×2，電腦橫向 4 格。 */
export function PeriodTotals({ totals }: { totals: BetTotals }) {
  const items = [
    { label: "區間總投注", value: formatAmount(totals.total_bet), tone: 0 },
    { label: "區間總中獎", value: formatAmount(totals.total_payout), tone: 0 },
    { label: "區間總淨損益", value: formatAmount(totals.net_profit), tone: totals.net_profit },
    { label: "區間投資報酬率", value: `${totals.return_on_bet}%`, tone: totals.net_profit },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map(({ label, value, tone }) => (
        <div key={label} className="rounded-xl border px-4 py-3">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="text-xl font-semibold">
            <ProfitText amount={tone}>{value}</ProfitText>
          </dd>
        </div>
      ))}
    </dl>
  );
}
