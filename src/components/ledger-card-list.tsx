import { ProfitText } from "@/components/profit-text";
import { RecordActions } from "@/components/record-actions";
import type { LedgerRow } from "@/lib/calculate-rolling-balance";
import { formatAmount } from "@/lib/format-amount";

function amountsOf(row: LedgerRow) {
  const isBet = row.record_type === "bet";
  return [
    { label: "投注", amount: row.bet_amount, show: isBet },
    { label: "中獎", amount: row.payout_amount ?? 0, show: isBet },
    { label: "入金", amount: row.deposit_amount, show: row.deposit_amount > 0 },
    { label: "出金", amount: row.withdrawal_amount, show: row.withdrawal_amount > 0 },
  ].filter((item) => item.show);
}

/** 手機版明細：一筆一張卡片，資訊與電腦版 9 欄相同（為 0 的出入金欄位不顯示）。 */
export function LedgerCardList({ rows }: { rows: LedgerRow[] }) {
  return (
    <ul className="divide-y rounded-xl border text-sm">
      {rows.map((row) => (
        <li key={row.id} className="px-4 pt-3 pb-1">
          <div className="flex justify-between gap-3">
            <span className="min-w-0 truncate font-medium">{row.events_display}</span>
            {row.record_type === "bet" && (
              <ProfitText amount={row.net_profit} className="font-semibold">
                {formatAmount(row.net_profit)}
              </ProfitText>
            )}
          </div>
          <p className="text-muted-foreground">
            {row.bet_date.replaceAll("-", "/")}　編號 {row.bet_number ?? "-"}
          </p>
          <p className="mt-1 flex flex-wrap gap-x-4 tabular-nums">
            {amountsOf(row).map(({ label, amount }) => (
              <span key={label}>
                {label} {formatAmount(amount)}
              </span>
            ))}
          </p>
          <div className="flex items-center justify-between tabular-nums">
            <span>
              帳戶金額 <strong className="font-semibold">{formatAmount(row.account_balance)}</strong>
            </span>
            <RecordActions record={row} />
          </div>
        </li>
      ))}
    </ul>
  );
}
