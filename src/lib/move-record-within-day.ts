import type { LedgerRecord } from "./ledger-record-types";
import { sortLedgerRecords } from "./sort-ledger-records";

export interface SortOrderChange {
  id: string;
  sort_order: number;
}

/**
 * 將已結算紀錄在同一天內往前（較早）或往後（較晚）移一格，回傳需要更新的 sort_order。
 * 對調對象是最近的已結算紀錄，會跳過明細頁看不到的待輸入注單。
 * 已在當天最前或最後時回傳空陣列。
 */
export function moveRecordWithinDay(
  records: readonly LedgerRecord[],
  id: string,
  direction: "earlier" | "later",
): SortOrderChange[] {
  const target = records.find((record) => record.id === id);
  if (!target || target.status !== "settled") return [];

  const sameDay = sortLedgerRecords(records.filter((record) => record.bet_date === target.bet_date));
  const from = sameDay.findIndex((record) => record.id === id);
  const step = direction === "earlier" ? -1 : 1;
  let to = from + step;
  while (sameDay[to]?.status === "pending") to += step;
  if (!sameDay[to]) return [];

  [sameDay[from], sameDay[to]] = [sameDay[to], sameDay[from]];
  // 整天重新編排，避免既有權重相同時對調後沒有效果
  return sameDay
    .map((record, index) => ({ id: record.id, sort_order: index + 1, previous: record.sort_order }))
    .filter((change) => change.sort_order !== change.previous)
    .map(({ id, sort_order }) => ({ id, sort_order }));
}
