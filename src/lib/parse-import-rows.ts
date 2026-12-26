import { CASHFLOW_DISPLAY_NAME } from "./ledger-record-types";
import { normalizeEventNames } from "./normalize-event-names";
import { parseAmount } from "./parse-amount";
import { parseImportDate } from "./parse-import-date";

export const IMPORT_SHEET_NAME = "明細";
const REQUIRED_COLUMNS = ["投注日期", "賽事", "入金", "出金", "投注金額", "中獎金額", "帳戶金額"] as const;
type ColumnName = (typeof REQUIRED_COLUMNS)[number];

export interface ImportRow {
  /** Excel 列號，從 1 起算 */
  row_number: number;
  record_type: "cashflow" | "bet";
  bet_date: string;
  events_array: string[];
  events_display: string;
  is_parlay: boolean;
  deposit_amount: number;
  withdrawal_amount: number;
  bet_amount: number;
  /** null 代表 Excel 沒填，需由使用者決定；不可當成 0 */
  payout_amount: number | null;
  /** Excel 上的帳戶金額，只用來對帳 */
  excel_balance: number | null;
}

export interface ImportRowError {
  row_number: number;
  message: string;
}

export type ParsedImport =
  | { ok: false; missingColumns: string[] }
  | { ok: true; rows: ImportRow[]; errors: ImportRowError[] };

const isBlank = (cell: unknown) => cell === null || cell === undefined || String(cell).trim() === "";

function readAmount(cell: unknown, column: ColumnName): number | null {
  const amount = parseAmount(isBlank(cell) ? "" : String(cell));
  if (amount === "invalid") throw new Error(`「${column}」不是 0 以上的整數`);
  return amount === "empty" ? null : amount;
}

function parseRow(row_number: number, cellOf: (column: ColumnName) => unknown): ImportRow {
  const bet_date = parseImportDate(cellOf("投注日期"));
  if (!bet_date) throw new Error("無法辨識「投注日期」");

  const deposit_amount = readAmount(cellOf("入金"), "入金") ?? 0;
  const withdrawal_amount = readAmount(cellOf("出金"), "出金") ?? 0;
  const bet_amount = readAmount(cellOf("投注金額"), "投注金額") ?? 0;
  const payout_amount = readAmount(cellOf("中獎金額"), "中獎金額");
  const balance = cellOf("帳戶金額");
  const common = {
    row_number,
    bet_date,
    deposit_amount,
    withdrawal_amount,
    bet_amount,
    excel_balance: typeof balance === "number" ? balance : null,
  };

  const hasCashflow = deposit_amount > 0 || withdrawal_amount > 0;
  if (hasCashflow && bet_amount > 0) throw new Error("同一列同時有出入金和投注");
  if (!hasCashflow && bet_amount === 0) throw new Error("沒有入金、出金或投注金額");
  if (hasCashflow) {
    if (payout_amount) throw new Error("出入金的列不應該有中獎金額");
    return {
      ...common,
      record_type: "cashflow",
      events_array: [],
      events_display: CASHFLOW_DISPLAY_NAME,
      is_parlay: false,
      payout_amount: 0,
    };
  }

  const eventCell = cellOf("賽事");
  const names = isBlank(eventCell) || String(eventCell).trim() === "-" ? [] : String(eventCell).split("/");
  const events = normalizeEventNames(names);
  if (events.events_array.some((name) => name.length > 30)) throw new Error("賽事名稱超過 30 個字");
  return { ...common, record_type: "bet", ...events, payout_amount };
}

/** 解析「明細」工作表。沒有投注日期的列一律略過，有問題的列收集到 errors。 */
export function parseImportRows(sheet: readonly (readonly unknown[])[]): ParsedImport {
  const header = (sheet[0] ?? []).map((cell) => String(cell ?? "").trim());
  const missingColumns = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
  if (missingColumns.length > 0) return { ok: false, missingColumns };

  const rows: ImportRow[] = [];
  const errors: ImportRowError[] = [];
  sheet.slice(1).forEach((cells, index) => {
    const cellOf = (column: ColumnName) => cells[header.indexOf(column)];
    if (isBlank(cellOf("投注日期"))) return;
    const row_number = index + 2;
    try {
      rows.push(parseRow(row_number, cellOf));
    } catch (error) {
      errors.push({ row_number, message: error instanceof Error ? error.message : "無法讀取這一列" });
    }
  });
  return { ok: true, rows, errors };
}
