import { getNextSortOrder, type NewLedgerRecord } from "./build-ledger-record";
import type { LedgerRecord } from "./ledger-record-types";
import type { ImportRow } from "./parse-import-rows";

/** 中獎金額空白的列要怎麼處理：未中獎，或放入待輸入區 */
export type BlankPayoutChoice = "lost" | "pending";

/** 將 Excel 列轉成帳本紀錄，同日順序沿用 Excel 的列順序，並接在當天既有紀錄之後。 */
export function buildImportRecords(
  rows: readonly ImportRow[],
  existing: readonly LedgerRecord[],
  choices: ReadonlyMap<number, BlankPayoutChoice>,
): NewLedgerRecord[] {
  const nextOrders = new Map<string, number>();
  return rows.map((row) => {
    const sort_order = nextOrders.get(row.bet_date) ?? getNextSortOrder(existing, row.bet_date);
    nextOrders.set(row.bet_date, sort_order + 1);

    const choice = choices.get(row.row_number);
    if (row.payout_amount === null && !choice) throw new Error(`第 ${row.row_number} 列還沒選擇中獎結果`);
    const isPending = row.payout_amount === null && choice === "pending";
    return {
      record_type: row.record_type,
      status: isPending ? "pending" : "settled",
      bet_date: row.bet_date,
      sort_order,
      events_array: row.events_array,
      events_display: row.events_display,
      is_parlay: row.is_parlay,
      deposit_amount: row.deposit_amount,
      withdrawal_amount: row.withdrawal_amount,
      bet_amount: row.bet_amount,
      payout_amount: isPending ? null : (row.payout_amount ?? 0),
    };
  });
}
