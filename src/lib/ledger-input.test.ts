import { describe, expect, it } from "vitest";
import { buildLedgerRecord, type LedgerFormInput } from "./build-ledger-record";
import { getTodayDate } from "./get-today-date";
import { parseAmount } from "./parse-amount";
import { sampleLedgerRecords as sample } from "./sample-ledger-records";
import { toDateRange } from "./select-period";
import { validateCategoryName } from "./validate-category-name";

const form: LedgerFormInput = { bet_date: "2026-01-12", events: [], deposit: "", withdrawal: "", bet: "" };
const build = (change: Partial<LedgerFormInput>) => buildLedgerRecord({ ...form, ...change }, sample);

describe("輸入分流", () => {
  it("純出入金直接存檔且免選賽事", () => {
    expect(build({ deposit: "1,000", events: ["NBA"] })).toMatchObject({
      ok: true,
      record: { record_type: "cashflow", status: "settled", events_display: "帳戶出入金", events_array: [], deposit_amount: 1000, payout_amount: 0 },
    });
    expect(build({ withdrawal: "300" })).toMatchObject({ ok: true, record: { withdrawal_amount: 300 } });
  });

  it("投注進待輸入區並排在當天最後", () => {
    expect(build({ bet: "100", events: ["NHL", "NBA"] })).toMatchObject({
      ok: true,
      record: { record_type: "bet", status: "pending", events_display: "NBA/NHL", is_parlay: true, payout_amount: null, sort_order: 8 },
    });
    expect(build({ bet: "100", events: ["NBA"], bet_date: "2026-03-01" })).toMatchObject({ record: { sort_order: 1 } });
  });

  it.each([
    ["出入金與投注混填", { deposit: "100", bet: "100", events: ["NBA"] }],
    ["全部空白", {}],
    ["全部為 0", { deposit: "0", bet: "0" }],
    ["投注沒選賽事", { bet: "100" }],
    ["負數", { bet: "-100", events: ["NBA"] }],
    ["小數", { deposit: "1.5" }],
    ["沒有日期", { deposit: "100", bet_date: "" }],
  ])("擋下%s", (_label, change) => expect(build(change).ok).toBe(false));
});

it("金額空白與 0 不同", () => {
  expect(parseAmount(" ")).toBe("empty");
  expect(parseAmount("0")).toBe(0);
  expect(parseAmount("1e3")).toBe("invalid");
  expect(parseAmount("9999999999")).toBe("invalid");
});

it("今日日期採用裝置時區", () => {
  expect(getTodayDate(new Date(2026, 0, 5, 0, 30))).toBe("2026-01-05");
  expect(getTodayDate(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
});

it("賽事名稱檢查", () => {
  expect(validateCategoryName("MLB", ["NBA"])).toBeNull();
  for (const name of [" ", "nba ", "NBA/NHL", "長".repeat(31)]) expect(validateCategoryName(name, ["NBA"])).not.toBeNull();
});

it("篩選條件轉換", () => {
  const base = { date: "2026-01-07", start: "2026-02-01", end: "2026-01-01" };
  expect(toDateRange({ ...base, mode: "all" })).toBeNull();
  expect(toDateRange({ ...base, mode: "day" })).toEqual({ start: "2026-01-07", end: "2026-01-07" });
  expect(toDateRange({ ...base, mode: "week" })).toEqual({ start: "2026-01-05", end: "2026-01-11" });
  expect(toDateRange({ ...base, mode: "custom" })).toEqual({ start: "2026-01-01", end: "2026-02-01" });
});
