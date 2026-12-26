import { CASHFLOW_DISPLAY_NAME, type LedgerRecord } from "./ledger-record-types";
import { normalizeEventNames } from "./normalize-event-names";

/** 以下全為虛構數字，合計與 docs/SPEC.md 的範例一致，供示範畫面與測試使用。 */
function sampleDeposit(order: number, bet_date: string, amount: number): LedgerRecord {
  return {
    id: `sample-${order}`,
    record_type: "cashflow",
    status: "settled",
    bet_date,
    sort_order: order,
    events_array: [],
    events_display: CASHFLOW_DISPLAY_NAME,
    is_parlay: false,
    deposit_amount: amount,
    withdrawal_amount: 0,
    bet_amount: 0,
    payout_amount: 0,
    created_at: order,
  };
}

function sampleBet(
  order: number,
  bet_date: string,
  events: string[],
  bet_amount: number,
  payout_amount: number | null,
): LedgerRecord {
  return {
    id: `sample-${order}`,
    record_type: "bet",
    status: payout_amount === null ? "pending" : "settled",
    bet_date,
    sort_order: order,
    ...normalizeEventNames(events),
    deposit_amount: 0,
    withdrawal_amount: 0,
    bet_amount,
    payout_amount,
    created_at: order,
  };
}

export const sampleLedgerRecords: LedgerRecord[] = [
  sampleDeposit(1, "2026-01-05", 5000),
  sampleBet(2, "2026-01-05", ["NBA"], 3000, 4500),
  sampleBet(3, "2026-01-06", ["NBA"], 4000, 0),
  sampleBet(4, "2026-01-08", ["NHL"], 2000, 3500),
  sampleDeposit(5, "2026-01-12", 7000),
  sampleBet(6, "2026-01-12", ["NHL", "NBA"], 1000, 0),
  sampleBet(7, "2026-01-12", ["英超"], 5000, 7000),
  sampleBet(8, "2026-01-18", ["英超", "德乙", "義甲"], 1000, 0),
  sampleBet(9, "2026-01-18", ["MLB"], 4000, 0),
  sampleBet(10, "2026-01-19", ["NBA"], 500, null),
];
