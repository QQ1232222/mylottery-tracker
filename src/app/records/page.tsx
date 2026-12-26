"use client";

import { useMemo, useState } from "react";
import { LedgerCardList } from "@/components/ledger-card-list";
import { useLedger } from "@/components/ledger-provider";
import { LedgerTable } from "@/components/ledger-table";
import { PeriodFilter } from "@/components/period-filter";
import { PeriodTotals } from "@/components/period-totals";
import { calculateBetTotals } from "@/lib/calculate-bet-totals";
import { calculateLedgerRows } from "@/lib/calculate-rolling-balance";
import { filterByDateRange } from "@/lib/filter-by-date-range";
import { getTodayDate } from "@/lib/get-today-date";
import { createDefaultPeriod, toDateRange } from "@/lib/select-period";

export default function RecordsPage() {
  const { records } = useLedger();
  const [selection, setSelection] = useState(() => createDefaultPeriod(getTodayDate()));
  // 由舊到新用完整歷史算出編號與餘額，再篩選日期；最後才反過來讓最新的在最上面
  const allRows = useMemo(() => calculateLedgerRows(records), [records]);
  const rows = filterByDateRange(allRows, toDateRange(selection)).reverse();

  return (
    <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
      <h1 className="sr-only">明細</h1>
      <PeriodFilter selection={selection} onChange={setSelection} />
      <PeriodTotals totals={calculateBetTotals(rows)} />
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {allRows.length === 0 ? "還沒有已存檔的紀錄。" : "這段期間沒有紀錄。"}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">最新的在最上面。↑↓ 只能調整同一天內的順序。</p>
          <div className="hidden md:block">
            <LedgerTable rows={rows} />
          </div>
          <div className="md:hidden">
            <LedgerCardList rows={rows} />
          </div>
        </>
      )}
    </main>
  );
}
