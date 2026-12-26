"use client";

import { useMemo, useState } from "react";
import { EventProfitTable } from "@/components/event-profit-table";
import { useLedger } from "@/components/ledger-provider";
import { PeriodFilter } from "@/components/period-filter";
import { calculateEventProfit } from "@/lib/calculate-event-profit";
import { filterByDateRange } from "@/lib/filter-by-date-range";
import { getTodayDate } from "@/lib/get-today-date";
import { createDefaultPeriod, toDateRange } from "@/lib/select-period";

export default function EventsPage() {
  const { records } = useLedger();
  const [selection, setSelection] = useState(() => createDefaultPeriod(getTodayDate()));
  const report = useMemo(
    () => calculateEventProfit(filterByDateRange(records, toDateRange(selection))),
    [records, selection],
  );

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <h1 className="text-lg font-semibold">各賽事損益</h1>
      <PeriodFilter selection={selection} onChange={setSelection} />
      <EventProfitTable report={report} />
      <p className="text-sm text-muted-foreground">淨利潤 = 淨損益 ÷ 投注金額。不含出入金和還沒開獎的注單。</p>
    </main>
  );
}
