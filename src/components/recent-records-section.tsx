import Link from "next/link";
import { useLedger } from "@/components/ledger-provider";
import { ProfitText } from "@/components/profit-text";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateLedgerRows, type LedgerRow } from "@/lib/calculate-rolling-balance";
import { formatAmount } from "@/lib/format-amount";

const RECENT_COUNT = 5;

/** 注單顯示淨損益；出入金不是賺賠，只標示入金或出金，不上色。 */
function RecentAmount({ row }: { row: LedgerRow }) {
  if (row.record_type === "bet") {
    return <ProfitText amount={row.net_profit}>{formatAmount(row.net_profit)}</ProfitText>;
  }
  return (
    <span className="flex flex-col items-end">
      {row.deposit_amount > 0 && <span>入金 {formatAmount(row.deposit_amount)}</span>}
      {row.withdrawal_amount > 0 && <span>出金 {formatAmount(row.withdrawal_amount)}</span>}
    </span>
  );
}

/** 明細中最後幾筆已存檔的紀錄，最新的在最上面。 */
export function RecentRecordsSection() {
  const { records } = useLedger();
  const recent = calculateLedgerRows(records).slice(-RECENT_COUNT).reverse();
  return (
    <Card>
      <CardHeader>
        <CardTitle>最近紀錄</CardTitle>
        <CardAction>
          <Link href="/records" className="-my-3 flex h-11 items-center text-muted-foreground hover:text-foreground">
            看全部明細
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {recent.length === 0 ? (
          <p className="text-muted-foreground">還沒有已存檔的紀錄。</p>
        ) : (
          <ul className="divide-y tabular-nums">
            {recent.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-4 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate">{row.events_display}</span>
                  <span className="block text-xs text-muted-foreground">{row.bet_date.replaceAll("-", "/")}</span>
                </span>
                <RecentAmount row={row} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
