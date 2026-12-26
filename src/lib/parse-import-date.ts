const MS_PER_DAY = 86_400_000;
/** Excel 日期序號 25569 = 1970-01-01 */
const EXCEL_UNIX_EPOCH = 25_569;

function toIsoDate(time: number): string | null {
  const date = new Date(time);
  const year = date.getUTCFullYear();
  return year >= 2000 && year <= 2100 ? date.toISOString().slice(0, 10) : null;
}

/** 接受 Excel 日期、日期序號，或 2026/1/5、2026-01-05 這類文字；無法辨識時回傳 null。 */
export function parseImportDate(cell: unknown): string | null {
  if (cell instanceof Date) return Number.isNaN(cell.getTime()) ? null : toIsoDate(cell.getTime());
  if (typeof cell === "number") return toIsoDate((Math.floor(cell) - EXCEL_UNIX_EPOCH) * MS_PER_DAY);

  const match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(String(cell ?? "").trim());
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  // 擋下 2026/2/30 這類不存在、會自動進位的日期
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? toIsoDate(date.getTime()) : null;
}
