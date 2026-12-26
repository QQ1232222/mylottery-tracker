import { describe, expect, it } from "vitest";
import readExcelFile from "read-excel-file/node";
import writeExcelFile from "write-excel-file/node";
import { buildExportSheet } from "./build-export-sheet";
import { calculateFinancialSummary } from "./calculate-financial-summary";
import { calculateLedgerRows } from "./calculate-rolling-balance";
import type { LedgerRecord } from "./ledger-record-types";
import { IMPORT_SHEET_NAME, parseImportRows } from "./parse-import-rows";
import { planImport } from "./plan-import";
import { sampleLedgerRecords } from "./sample-ledger-records";

/** 真的寫成 .xlsx 再讀回來，確認備份檔可以還原。 */
async function writeAndRead(records: readonly LedgerRecord[]) {
  const options = { sheet: IMPORT_SHEET_NAME, dateFormat: "yyyy/mm/dd" };
  const buffer = await writeExcelFile(buildExportSheet(records), options).toBuffer();
  const sheet = (await readExcelFile(buffer)).find((item) => item.sheet === IMPORT_SHEET_NAME);
  const parsed = parseImportRows(sheet?.data ?? []);
  if (!parsed.ok || parsed.errors.length > 0) throw new Error(JSON.stringify(parsed));
  return parsed.rows;
}

const contentOf = (records: readonly LedgerRecord[]) =>
  calculateLedgerRows(records).map((row) => [
    row.bet_date,
    row.events_display,
    row.bet_number,
    row.net_profit,
    row.account_balance,
  ]);

describe("匯出備份", () => {
  it("匯回空的帳本後，明細順序、餘額與未開獎都和原本相同", async () => {
    const rows = await writeAndRead(sampleLedgerRecords);
    const pendingRows = rows.filter((row) => row.payout_amount === null);
    expect(pendingRows.length).toBeGreaterThan(0);

    const plan = planImport(rows, [], [], new Map(pendingRows.map((row) => [row.row_number, "pending" as const])));
    expect(plan.mismatch).toBeNull();
    const restored = (plan.ready?.records ?? []).map((record, index) => ({ ...record, id: `r${index}`, created_at: 0 }));
    expect(contentOf(restored)).toEqual(contentOf(sampleLedgerRecords));
    expect(calculateFinancialSummary(restored)).toEqual(calculateFinancialSummary(sampleLedgerRecords));
  });

  it("匯回原本的帳本時，不會重複新增", async () => {
    const plan = planImport(await writeAndRead(sampleLedgerRecords), sampleLedgerRecords, [], new Map());
    expect(plan.newRows).toEqual([]);
  });
});
