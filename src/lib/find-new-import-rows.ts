import type { LedgerRecord } from "./ledger-record-types";
import type { ImportRow } from "./parse-import-rows";

type Comparable = Pick<
  LedgerRecord,
  "bet_date" | "events_display" | "deposit_amount" | "withdrawal_amount" | "bet_amount" | "payout_amount"
>;

const baseKeyOf = (item: Comparable) =>
  [item.bet_date, item.events_display, item.deposit_amount, item.withdrawal_amount, item.bet_amount].join("|");

/**
 * 找出帳本裡還沒有的列。以「相同紀錄的筆數」比對：同一天可能真的有內容完全相同的注單，
 * 所以每筆既有紀錄只會抵銷一列，多出來的仍要匯入。
 */
export function findNewImportRows(rows: readonly ImportRow[], existing: readonly LedgerRecord[]): ImportRow[] {
  const unmatched = new Map<string, (number | null)[]>();
  for (const record of existing) {
    const key = baseKeyOf(record);
    unmatched.set(key, [...(unmatched.get(key) ?? []), record.payout_amount]);
  }
  const consume = (row: ImportRow, isMatch: (payout: number | null) => boolean) => {
    const payouts = unmatched.get(baseKeyOf(row)) ?? [];
    const index = payouts.findIndex(isMatch);
    if (index >= 0) payouts.splice(index, 1);
    return index >= 0;
  };

  // 先配對內容完全相同的，再配對其中一邊還沒填中獎金額的同一筆注單
  return rows
    .filter((row) => !consume(row, (payout) => payout === row.payout_amount))
    .filter((row) => !consume(row, (payout) => payout === null || row.payout_amount === null));
}
