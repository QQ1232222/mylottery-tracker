import { IMPORT_SHEET_NAME, parseImportRows, type ImportRow } from "./parse-import-rows";

export type ImportFileResult =
  | { ok: true; rows: ImportRow[] }
  | { ok: false; message: string; details: string[] };

const fail = (message: string, details: string[] = []): ImportFileResult => ({ ok: false, message, details });

/** 在瀏覽器內解析 Excel，檔案不會傳送到任何地方。 */
export async function readImportFile(file: File): Promise<ImportFileResult> {
  if (!file.name.toLowerCase().endsWith(".xlsx")) return fail("請選擇 .xlsx 檔案。");
  try {
    // 選檔後才載入解析套件，不拖慢其他頁面
    const { default: readExcelFile } = await import("read-excel-file/browser");
    const sheets = await readExcelFile(file);
    const sheet = sheets.find((item) => item.sheet.trim() === IMPORT_SHEET_NAME);
    if (!sheet) return fail(`找不到名為「${IMPORT_SHEET_NAME}」的工作表。`);

    const parsed = parseImportRows(sheet.data);
    if (!parsed.ok) return fail("第一列缺少這些欄位：", parsed.missingColumns);
    if (parsed.errors.length > 0) {
      return fail(
        "有幾列看不懂，請在 Excel 修正後重新選檔：",
        parsed.errors.map((error) => `第 ${error.row_number} 列：${error.message}`),
      );
    }
    return parsed.rows.length > 0 ? { ok: true, rows: parsed.rows } : fail("工作表裡沒有任何紀錄。");
  } catch {
    return fail("讀不到這個檔案，可能已損壞或設有密碼。");
  }
}
