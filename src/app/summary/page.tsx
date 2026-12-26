"use client";

import { FinancialSummaryCard } from "@/components/financial-summary-card";
import { useLedger } from "@/components/ledger-provider";
import { calculateFinancialSummary } from "@/lib/calculate-financial-summary";

export default function SummaryPage() {
  const { records } = useLedger();
  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="sr-only">財務總表</h1>
      <FinancialSummaryCard summary={calculateFinancialSummary(records)} />
    </main>
  );
}
