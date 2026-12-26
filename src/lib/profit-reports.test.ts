import { describe, expect, it } from "vitest";
import { calculateBetTotals } from "./calculate-bet-totals";
import { calculateEventProfit } from "./calculate-event-profit";
import { calculateFinancialSummary } from "./calculate-financial-summary";
import { calculatePercentage } from "./calculate-percentage";
import { normalizeEventNames } from "./normalize-event-names";
import { sampleLedgerRecords as sample } from "./sample-ledger-records";

describe("百分比", () => {
  it.each([
    [-5000, 20000, -25],
    [-5000, 12000, -42],
    [-385, 1000, -39],
    [385, 1000, 39],
    [285, 1000, 29],
    [-1, 1000, 0],
    [100, 0, 0],
  ])("%i ÷ %i = %i%%", (numerator, denominator, expected) => {
    expect(calculatePercentage(numerator, denominator)).toBe(expected);
  });
});

describe("賽事名稱正規化", () => {
  it("勾選順序不同仍為同一組合", () => {
    expect(normalizeEventNames(["NHL", "NBA"]).events_display).toBe("NBA/NHL");
    expect(normalizeEventNames(["英超", "德乙", "義甲"])).toEqual(normalizeEventNames(["義甲", "英超", "德乙"]));
    expect(normalizeEventNames(["英超", "德乙", "義甲"]).events_display).toBe("德乙/義甲/英超");
  });

  it("重複選同一賽事視為單一賽事", () => {
    expect(normalizeEventNames(["NBA", " NBA "])).toEqual({
      events_array: ["NBA"],
      events_display: "NBA",
      is_parlay: false,
    });
  });

  it("擋下空白與含 / 的名稱", () => {
    expect(() => normalizeEventNames([" "])).toThrow();
    expect(() => normalizeEventNames(["NBA/NHL"])).toThrow();
  });
});

describe("各賽事淨損益", () => {
  const report = calculateEventProfit(sample);

  it("單一賽事與串關分區，並排除出入金與未開獎", () => {
    expect(report.single.rows.map((row) => row.events_display)).toEqual(["MLB", "NBA", "NHL", "英超"]);
    expect(report.parlay.rows.map((row) => row.events_display)).toEqual(["NBA/NHL", "德乙/義甲/英超"]);
    expect(report.single.rows[1]).toMatchObject({ total_bet: 7000, total_payout: 4500, net_profit: -2500, return_on_bet: -36 });
  });

  it("兩區小計加總等於總合計", () => {
    expect(report.total).toEqual({ total_bet: 20000, total_payout: 15000, net_profit: -5000, return_on_bet: -25 });
    expect(report.single.subtotal.total_bet + report.parlay.subtotal.total_bet).toBe(report.total.total_bet);
    expect(report.single.subtotal.net_profit + report.parlay.subtotal.net_profit).toBe(report.total.net_profit);
  });

  it("沒有投注時全部為 0", () => {
    expect(calculateBetTotals([])).toEqual({ total_bet: 0, total_payout: 0, net_profit: 0, return_on_bet: 0 });
  });
});

describe("財務總表", () => {
  it("與 SPEC.md 的 9 項範例數值一致", () => {
    expect(calculateFinancialSummary(sample)).toEqual({
      total_deposit: 12000,
      total_withdrawal: 0,
      total_bet: 20000,
      total_payout: 15000,
      net_profit: -5000,
      return_on_deposit: -42,
      current_balance: 7000,
      pending_bet: 500,
      available_balance: 6500,
    });
  });

  it("沒有入金時報酬率為 0", () => {
    const betsOnly = sample.filter((record) => record.record_type === "bet");
    expect(calculateFinancialSummary(betsOnly).return_on_deposit).toBe(0);
  });
});
