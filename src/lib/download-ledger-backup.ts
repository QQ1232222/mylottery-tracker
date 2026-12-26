import { buildExportSheet } from "./build-export-sheet";
import type { LedgerRecord } from "./ledger-record-types";
import { IMPORT_SHEET_NAME } from "./parse-import-rows";

/** 在瀏覽器內產生 Excel 並下載，帳本不會傳送到任何地方。 */
export async function downloadLedgerBackup(records: readonly LedgerRecord[], today: string): Promise<void> {
  // 按下按鈕後才載入，不拖慢其他頁面
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  await writeExcelFile(buildExportSheet(records), {
    sheet: IMPORT_SHEET_NAME,
    dateFormat: "yyyy/mm/dd",
    stickyRowsCount: 1,
    columns: [{ width: 12 }, { width: 20 }, ...Array.from({ length: 7 }, () => ({ width: 11 }))],
  }).toFile(`運彩帳本備份_${today}.xlsx`);
}
