import { buildImportRecords, type BlankPayoutChoice } from "./build-import-records";
import type { NewLedgerRecord } from "./build-ledger-record";
import { calculateFinancialSummary, type FinancialSummary } from "./calculate-financial-summary";
import { findBalanceMismatch, type BalanceMismatch } from "./check-import-balances";
import { findNewImportRows } from "./find-new-import-rows";
import type { LedgerRecord } from "./ledger-record-types";
import type { ImportRow } from "./parse-import-rows";

export interface ImportPlan {
  newRows: ImportRow[];
  duplicateCount: number;
  /** 帳本裡有、但這份 Excel 沒有的筆數 */
  unrelatedCount: number;
  /** 需要使用者選擇中獎結果的列 */
  blankRows: ImportRow[];
  newCategories: string[];
  mismatch: BalanceMismatch | null;
  /** 還有空白列沒選擇時為 null */
  ready: { records: NewLedgerRecord[]; added: FinancialSummary; balanceAfter: number } | null;
}

/** 只計算、不寫入：整理出匯入預覽需要的全部資訊。 */
export function planImport(
  rows: readonly ImportRow[],
  existing: readonly LedgerRecord[],
  categoryNames: readonly string[],
  choices: ReadonlyMap<number, BlankPayoutChoice>,
): ImportPlan {
  const newRows = findNewImportRows(rows, existing);
  const duplicateCount = rows.length - newRows.length;
  const blankRows = newRows.filter((row) => row.payout_amount === null);
  const eventNames = new Set(newRows.flatMap((row) => row.events_array));

  let ready: ImportPlan["ready"] = null;
  if (blankRows.every((row) => choices.has(row.row_number))) {
    const records = buildImportRecords(newRows, existing, choices);
    const added = calculateFinancialSummary(
      records.map((record, index) => ({ ...record, id: String(index), created_at: 0 })),
    );
    const balanceAfter = calculateFinancialSummary(existing).current_balance + added.current_balance;
    ready = { records, added, balanceAfter };
  }
  return {
    newRows,
    duplicateCount,
    unrelatedCount: existing.length - duplicateCount,
    blankRows,
    newCategories: [...eventNames].filter((name) => !categoryNames.includes(name)).sort(),
    mismatch: findBalanceMismatch(rows),
    ready,
  };
}
