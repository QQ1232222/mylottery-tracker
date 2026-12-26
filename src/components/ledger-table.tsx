import { ProfitText } from "@/components/profit-text";
import { RecordActions } from "@/components/record-actions";
import type { LedgerRow } from "@/lib/calculate-rolling-balance";
import { formatAmount } from "@/lib/format-amount";

const TEXT_COLUMNS = ["投注日期", "賽事", "投注編號"];
const AMOUNT_COLUMNS = ["入金", "出金", "投注金額", "中獎金額", "帳戶金額", "淨損益"];

/** 電腦版明細：9 欄表格加操作欄。 */
export function LedgerTable({ rows }: { rows: LedgerRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm whitespace-nowrap tabular-nums">
        <thead className="bg-muted text-muted-foreground">
          <tr>
            {TEXT_COLUMNS.map((name) => (
              <th key={name} scope="col" className="px-3 py-2 text-left font-medium">
                {name}
              </th>
            ))}
            {AMOUNT_COLUMNS.map((name) => (
              <th key={name} scope="col" className="px-3 py-2 text-right font-medium">
                {name}
              </th>
            ))}
            <th scope="col" className="px-3 py-2 text-right font-medium">
              操作
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-3 py-1">{row.bet_date.replaceAll("-", "/")}</td>
              <td className="px-3 py-1">{row.events_display}</td>
              <td className="px-3 py-1">{row.bet_number ?? "-"}</td>
              {[row.deposit_amount, row.withdrawal_amount, row.bet_amount, row.payout_amount ?? 0].map(
                (amount, index) => (
                  <td key={AMOUNT_COLUMNS[index]} className="px-3 py-1 text-right">
                    {formatAmount(amount)}
                  </td>
                ),
              )}
              <td className="px-3 py-1 text-right font-semibold">{formatAmount(row.account_balance)}</td>
              <td className="px-3 py-1 text-right">
                <ProfitText amount={row.net_profit}>{formatAmount(row.net_profit)}</ProfitText>
              </td>
              <td className="px-1 py-1">
                <RecordActions record={row} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
