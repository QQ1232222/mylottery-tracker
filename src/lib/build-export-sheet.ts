import { calculateLedgerRows } from "./calculate-rolling-balance";
import type { LedgerRecord } from "./ledger-record-types";
import { sortLedgerRecords } from "./sort-ledger-records";

/** 與匯入使用相同的欄位名稱，備份檔才能直接匯回。 */
export const EXPORT_COLUMNS = [
  "投注日期",
  "賽事",
  "投注編號",
  "入金",
  "出金",
  "投注金額",
  "中獎金額",
  "帳戶金額",
  "淨損益",
] as const;

export type ExportCell = string | number | Date | null;

const toExcelDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

/**
 * 產生「明細」工作表內容。還沒開獎的注單放在最後，中獎金額與帳戶金額留空：
 * 它們還沒計入餘額，夾在中間會讓匯回時對帳不符。
 */
export function buildExportSheet(records: readonly LedgerRecord[]): ExportCell[][] {
  const settled = calculateLedgerRows(records).map((row): ExportCell[] => [
    toExcelDate(row.bet_date),
    row.events_display,
    row.bet_number ?? "-",
    row.deposit_amount,
    row.withdrawal_amount,
    row.bet_amount,
    row.payout_amount,
    row.account_balance,
    row.net_profit,
  ]);
  const pending = sortLedgerRecords(records.filter((record) => record.status === "pending")).map(
    (record): ExportCell[] => [
      toExcelDate(record.bet_date),
      record.events_display,
      null,
      record.deposit_amount,
      record.withdrawal_amount,
      record.bet_amount,
      null,
      null,
      null,
    ],
  );
  return [[...EXPORT_COLUMNS], ...settled, ...pending];
}
