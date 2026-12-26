import { describe, expect, it } from "vitest";
import { buildImportRecords } from "./build-import-records";
import { calculateLedgerRows } from "./calculate-rolling-balance";
import { findBalanceMismatch } from "./check-import-balances";
import { findNewImportRows } from "./find-new-import-rows";
import type { LedgerRecord } from "./ledger-record-types";
import { parseImportDate } from "./parse-import-date";
import { parseImportRows, type ImportRow } from "./parse-import-rows";
import { planImport } from "./plan-import";

const HEADER = ["投注日期", "賽事", "投注編號", "入金", "出金", "投注金額", "中獎金額", "帳戶金額", "淨損益"];
const date = (day: number) => new Date(Date.UTC(2026, 0, day));
// 以下皆為虛構資料
const SHEET = [
  HEADER,
  [date(5), "NBA", "-", 1000, 0, 0, 0, 1000, 0],
  [date(5), "NHL/NBA", 1, 0, 0, 100, 250, 1150, 150],
  [date(6), "MLB", 3, 0, 0, 100, 0, 1050, -100],
  [date(6), "MLB", 4, 0, 0, 100, 0, 950, -100],
  [date(7), "MLB", 5, 0, 0, 200, null, 750, -200],
  [null, null, null, null, null, null, null, 750, 0],
];

function parse(sheet: unknown[][]): ImportRow[] {
  const parsed = parseImportRows(sheet);
  if (!parsed.ok || parsed.errors.length > 0) throw new Error(JSON.stringify(parsed));
  return parsed.rows;
}
const errorOf = (row: unknown[]) => {
  const parsed = parseImportRows([HEADER, row]);
  return parsed.ok ? parsed.errors : null;
};
const save = (rows: ImportRow[], choice: "lost" | "pending" = "lost"): LedgerRecord[] =>
  buildImportRecords(rows, [], new Map([[6, choice]])).map((record, index) => ({ ...record, id: `r${index}`, created_at: 0 }));

describe("解析", () => {
  const rows = parse(SHEET);
  it("略過沒有日期的列，保留 Excel 列號", () => expect(rows.map((row) => row.row_number)).toEqual([2, 3, 4, 5, 6]));
  it("出入金一律改標為帳戶出入金", () =>
    expect(rows[0]).toMatchObject({ record_type: "cashflow", events_display: "帳戶出入金", events_array: [] }));
  it("串關名稱重新排序", () => expect(rows[1]).toMatchObject({ events_display: "NBA/NHL", is_parlay: true }));
  it("空白中獎金額不當成 0", () => expect(rows[4].payout_amount).toBeNull());
  it("缺少欄位時列出名稱", () =>
    expect(parseImportRows([["投注日期", "賽事"]])).toEqual({
      ok: false,
      missingColumns: ["入金", "出金", "投注金額", "中獎金額", "帳戶金額"],
    }));

  it.each([
    ["混填", [date(5), "NBA", 1, 100, 0, 100, 0, 0, 0]],
    ["日期錯誤", ["2026/2/30", "NBA", 1, 0, 0, 100, 0, 0, 0]],
    ["負數", [date(5), "NBA", 1, 0, 0, -100, 0, 0, 0]],
    ["文字金額", [date(5), "NBA", 1, 0, 0, "一百", 0, 0, 0]],
    ["沒有賽事", [date(5), "-", 1, 0, 0, 100, 0, 0, 0]],
    ["沒有金額", [date(5), "NBA", 1, 0, 0, 0, 0, 0, 0]],
  ])("錯誤列附上列號：%s", (_label, row) => expect(errorOf(row)).toMatchObject([{ row_number: 2 }]));

  it("日期格式", () => {
    for (const cell of [date(5), 46027, 46027.5, "2026/1/5", "2026-01-05"]) expect(parseImportDate(cell)).toBe("2026-01-05");
    for (const cell of ["1/5", "明天", null, 3, new Date(NaN)]) expect(parseImportDate(cell)).toBeNull();
  });
});

describe("對帳", () => {
  it("餘額相符", () => expect(findBalanceMismatch(parse(SHEET))).toBeNull());
  it("指出第一個不符的列", () => {
    const wrong = SHEET.map((row, index) => (index === 3 ? row.with(7, 9999) : row));
    expect(findBalanceMismatch(parse(wrong))).toEqual({ row_number: 4, excel_balance: 9999, calculated_balance: 1050 });
  });
});

describe("轉成紀錄", () => {
  it("沿用 Excel 同日順序並重新編號", () => {
    const rows = calculateLedgerRows(save(parse(SHEET)));
    expect(rows.map((row) => row.bet_number)).toEqual([null, 1, 2, 3, 4]);
    expect(rows.map((row) => row.sort_order)).toEqual([1, 2, 1, 2, 1]);
    expect(rows.at(-1)?.account_balance).toBe(750);
  });
  it("空白列可放入待輸入區，沒選擇則不可匯入", () => {
    expect(save(parse(SHEET), "pending")[4]).toMatchObject({ status: "pending", payout_amount: null });
    expect(() => buildImportRecords(parse(SHEET), [], new Map())).toThrow("第 6 列");
  });
  it("接在當天既有紀錄之後", () => {
    const existing = save(parse(SHEET));
    expect(buildImportRecords([parse(SHEET)[2]], existing, new Map())[0].sort_order).toBe(3);
  });
});

describe("重複匯入", () => {
  const rows = parse(SHEET);
  it("同一份檔案再匯入時沒有新紀錄", () => {
    expect(findNewImportRows(rows, save(rows))).toEqual([]);
    expect(findNewImportRows(rows, save(rows, "pending"))).toEqual([]);
  });
  it("保留同日內容相同的多筆注單", () => {
    expect(findNewImportRows(rows, [])).toHaveLength(5);
    const onlyOneSaved = save(rows).filter((_record, index) => index !== 3);
    expect(findNewImportRows(rows, onlyOneSaved)).toHaveLength(1);
  });
  it("帳本裡已補填中獎金額，或還在待輸入區的同一筆不重複匯入", () => {
    const settledLater = save(rows, "pending").map((record) => (record.id === "r4" ? { ...record, status: "settled" as const, payout_amount: 500 } : record));
    expect(findNewImportRows(rows, settledLater)).toEqual([]);
    const filled = parse(SHEET.map((row, index) => (index === 5 ? row.with(6, 500).with(7, 1250) : row)));
    expect(findNewImportRows(filled, save(rows, "pending"))).toEqual([]);
  });
  it("只匯入新增的列", () => {
    const more = parse([...SHEET.slice(0, 6), [date(8), "NBA", 6, 0, 0, 50, 0, 700, -50]]);
    expect(findNewImportRows(more, save(rows)).map((row) => row.row_number)).toEqual([7]);
  });
});

describe("匯入預覽", () => {
  const rows = parse(SHEET);
  it("空白列選擇前不可匯入，選擇後列出合計", () => {
    expect(planImport(rows, [], ["NBA"], new Map())).toMatchObject({ ready: null, newCategories: ["MLB", "NHL"] });
    const plan = planImport(rows, [], [], new Map([[6, "pending"]]));
    expect(plan.ready).toMatchObject({ balanceAfter: 950, added: { total_bet: 300, pending_bet: 200 } });
  });
  it("提醒帳本裡有 Excel 沒有的紀錄，並算進匯入後餘額", () => {
    const [extra] = save(rows).map((record) => ({ ...record, bet_date: "2025-12-01", deposit_amount: 70 }));
    const plan = planImport(rows, [extra], [], new Map([[6, "lost"]]));
    expect(plan).toMatchObject({ duplicateCount: 0, unrelatedCount: 1, ready: { balanceAfter: 820 } });
  });
});
