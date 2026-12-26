"use client";

import { BalanceOverview } from "@/components/balance-overview";
import { PendingBetsSection } from "@/components/pending-bets-section";
import { RecentRecordsSection } from "@/components/recent-records-section";
import { RecordEntryForm } from "@/components/record-entry-form";

export default function EntryPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <h1 className="sr-only">記帳</h1>
      <BalanceOverview />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <RecordEntryForm />
        <div className="space-y-6">
          <PendingBetsSection />
          <RecentRecordsSection />
        </div>
      </div>
    </main>
  );
}
