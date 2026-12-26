"use client";

import { PendingBetsSection } from "@/components/pending-bets-section";
import { RecordEntryForm } from "@/components/record-entry-form";

export default function EntryPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="sr-only">記帳</h1>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <RecordEntryForm />
        <PendingBetsSection />
      </div>
    </main>
  );
}
