import { useLedger } from "@/components/ledger-provider";
import { ProfitText } from "@/components/profit-text";
import { Card, CardContent } from "@/components/ui/card";
import { calculateFinancialSummary } from "@/lib/calculate-financial-summary";
import { formatAmount } from "@/lib/format-amount";

/** 記帳頁最上方的帳戶概況，數字與財務總表使用同一份計算。 */
export function BalanceOverview() {
  const { records } = useLedger();
  const { current_balance, pending_bet, net_profit } = calculateFinancialSummary(records);
  return (
    <Card>
      <CardContent>
        <dl className="flex flex-wrap items-end gap-x-10 gap-y-3 tabular-nums">
          <div className="w-full sm:w-auto">
            <dt className="text-muted-foreground">帳戶餘額</dt>
            <dd className="text-3xl font-semibold">{formatAmount(current_balance)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">未開獎</dt>
            <dd className="text-lg">{formatAmount(pending_bet)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">總淨損益</dt>
            <dd className="text-lg">
              <ProfitText amount={net_profit}>{formatAmount(net_profit)}</ProfitText>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
