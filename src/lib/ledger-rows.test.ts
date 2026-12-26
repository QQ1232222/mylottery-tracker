import { describe, expect, it } from "vitest";
import { calculateLedgerRows } from "./calculate-rolling-balance";
import { filterByDateRange, getWeekRange } from "./filter-by-date-range";
import type { LedgerRecord } from "./ledger-record-types";
import { moveRecordWithinDay } from "./move-record-within-day";
import { sampleLedgerRecords as sample } from "./sample-ledger-records";

const numbers = (records: LedgerRecord[]) => calculateLedgerRows(records).map((row) => row.bet_number);
const balances = (records: LedgerRecord[]) => calculateLedgerRows(records).map((row) => row.account_balance);

function applyMove(records: LedgerRecord[], id: string, direction: "earlier" | "later") {
  const changes = new Map(moveRecordWithinDay(records, id, direction).map((c) => [c.id, c.sort_order]));
  return records.map((record) => ({ ...record, sort_order: changes.get(record.id) ?? record.sort_order }));
}

describe("動態編號與滾動餘額", () => {
  it("出入金不編號且不中斷順號，待輸入注單不列入", () => {
    expect(numbers(sample)).toEqual([null, 1, 2, 3, null, 4, 5, 6, 7]);
    expect(balances(sample)).toEqual([5000, 6500, 2500, 4000, 11000, 10000, 12000, 11000, 7000]);
  });

  it("輸入順序打亂時結果不變", () => {
    expect(calculateLedgerRows([...sample].reverse())).toEqual(calculateLedgerRows(sample));
  });

  it("補輸舊帳會插回對應日期並重算後續", () => {
    const old = { ...sample[1], id: "old", bet_date: "2026-01-01", bet_amount: 100, payout_amount: 0 };
    const rows = calculateLedgerRows([...sample, old]);
    expect(rows[0]).toMatchObject({ id: "old", bet_number: 1, account_balance: -100 });
    expect(rows.at(-1)).toMatchObject({ bet_number: 8, account_balance: 6900 });
  });

  it("刪除中間一筆後重新順號並重算餘額", () => {
    const rest = sample.filter((record) => record.id !== "sample-3");
    expect(numbers(rest)).toEqual([null, 1, 2, null, 3, 4, 5, 6]);
    expect(balances(rest).at(-1)).toBe(11000);
  });

  it("出金會扣減餘額，淨損益為 0", () => {
    const withdrawal = { ...sample[0], id: "w", bet_date: "2026-02-01", deposit_amount: 0, withdrawal_amount: 2000 };
    expect(calculateLedgerRows([...sample, withdrawal]).at(-1)).toMatchObject({
      bet_number: null,
      net_profit: 0,
      account_balance: 5000,
    });
  });

  it("沒有紀錄時回傳空陣列", () => expect(calculateLedgerRows([])).toEqual([]));
});

describe("同日順序微調", () => {
  it("下移後編號與餘額同步更新，最終餘額不變", () => {
    const rows = calculateLedgerRows(applyMove(sample, "sample-6", "later"));
    expect(rows.slice(5, 7).map((row) => row.id)).toEqual(["sample-7", "sample-6"]);
    expect(rows.slice(5, 7).map((row) => row.account_balance)).toEqual([13000, 12000]);
    expect(rows.at(-1)?.account_balance).toBe(7000);
  });

  it("不可跨日移動", () => {
    expect(moveRecordWithinDay(sample, "sample-3", "earlier")).toEqual([]);
    expect(moveRecordWithinDay(sample, "sample-9", "later")).toEqual([]);
  });

  it("權重相同時仍可對調", () => {
    const tied = sample.map((record) => ({ ...record, sort_order: 1 }));
    const rows = calculateLedgerRows(applyMove(tied, "sample-9", "earlier"));
    expect(rows.slice(-2).map((row) => row.id)).toEqual(["sample-9", "sample-8"]);
  });

  it("會跳過中間的待輸入注單", () => {
    const withPending = sample.map((record) =>
      record.id === "sample-6" ? { ...record, status: "pending" as const, payout_amount: null } : record,
    );
    const rows = calculateLedgerRows(applyMove(withPending, "sample-7", "earlier"));
    expect(rows.slice(4, 6).map((row) => row.id)).toEqual(["sample-7", "sample-5"]);
  });
});

describe("日期篩選", () => {
  it("篩選後保留真實歷史編號與餘額", () => {
    const rows = filterByDateRange(calculateLedgerRows(sample), { start: "2026-01-18", end: "2026-01-18" });
    expect(rows.map((row) => [row.bet_number, row.account_balance])).toEqual([[6, 11000], [7, 7000]]);
  });

  it("全部歷史不篩選", () => expect(filterByDateRange(sample, null)).toHaveLength(sample.length));

  it("單週為週一至週日，可跨年", () => {
    const week = { start: "2025-12-29", end: "2026-01-04" };
    for (const date of ["2025-12-29", "2026-01-01", "2026-01-04"]) expect(getWeekRange(date)).toEqual(week);
    expect(getWeekRange("2026-01-05").start).toBe("2026-01-05");
  });
});
