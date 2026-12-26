import type { LedgerRecord } from "./ledger-record-types";

/** 依 bet_date、sort_order、created_at 由舊至新排序，不更動原陣列。 */
export function sortLedgerRecords(records: readonly LedgerRecord[]): LedgerRecord[] {
  return [...records].sort((a, b) => {
    if (a.bet_date !== b.bet_date) return a.bet_date < b.bet_date ? -1 : 1;
    return a.sort_order - b.sort_order || a.created_at - b.created_at;
  });
}
