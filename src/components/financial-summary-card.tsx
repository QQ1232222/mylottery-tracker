import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FinancialSummary } from "@/lib/calculate-financial-summary";
import { formatAmount } from "@/lib/format-amount";
import { cn } from "@/lib/merge-class-names";

interface SummaryRow {
  label: string;
  note: string;
  value: string;
  tone?: "loss" | "gain";
}

function toneOf(amount: number): SummaryRow["tone"] {
  if (amount === 0) return undefined;
  return amount < 0 ? "loss" : "gain";
}

function buildRows(summary: FinancialSummary): SummaryRow[] {
  const profitTone = toneOf(summary.net_profit);
  return [
    { label: "累計總入金（本金）", note: "所有入金的總和", value: formatAmount(summary.total_deposit) },
    { label: "累計總出金", note: "所有出金的總和", value: formatAmount(summary.total_withdrawal) },
    { label: "總投注金額", note: "已開獎注單", value: formatAmount(summary.total_bet) },
    { label: "總中獎金額", note: "已開獎注單", value: formatAmount(summary.total_payout) },
    { label: "總淨損益", note: "總中獎 − 總投注", value: formatAmount(summary.net_profit), tone: profitTone },
    { label: "總投資報酬率", note: "總淨損益 ÷ 累計總入金", value: `${summary.return_on_deposit}%`, tone: profitTone },
    { label: "當前帳戶餘額", note: "入金 − 出金 + 總淨損益", value: formatAmount(summary.current_balance) },
    { label: "未開獎投注金額", note: "待輸入區的注單", value: formatAmount(summary.pending_bet) },
    { label: "帳戶可用餘額", note: "當前餘額 − 未開獎投注", value: formatAmount(summary.available_balance) },
  ];
}

export function FinancialSummaryCard({ summary }: { summary: FinancialSummary }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>財務總表</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="divide-y">
          {buildRows(summary).map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 py-3 last:font-semibold">
              <dt>
                {row.label}
                <span className="block text-xs font-normal text-muted-foreground">{row.note}</span>
              </dt>
              <dd
                className={cn(
                  "text-base tabular-nums",
                  row.tone === "loss" && "text-red-600",
                  row.tone === "gain" && "text-green-700",
                )}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
