import { AuthGate } from "@/components/auth-gate";
import { FinancialSummaryCard } from "@/components/financial-summary-card";
import { calculateFinancialSummary } from "@/lib/calculate-financial-summary";
import { sampleLedgerRecords } from "@/lib/sample-ledger-records";

export default function HomePage() {
  return (
    <AuthGate>
      <main className="mx-auto w-full max-w-2xl space-y-4 px-4 py-6 sm:py-10">
        <h1 className="text-2xl font-semibold">運彩記帳</h1>
        <p className="rounded-lg bg-muted px-3 py-2 text-sm">目前顯示的是虛構的範例資料，還沒有連接你的帳本。</p>
        <FinancialSummaryCard summary={calculateFinancialSummary(sampleLedgerRecords)} />
      </main>
    </AuthGate>
  );
}
