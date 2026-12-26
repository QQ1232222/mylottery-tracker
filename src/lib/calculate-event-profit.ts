import { calculateBetTotals, type BetTotals } from "./calculate-bet-totals";
import type { LedgerRecord } from "./ledger-record-types";

export interface EventProfitRow extends BetTotals {
  events_display: string;
}

export interface EventProfitSection {
  rows: EventProfitRow[];
  subtotal: BetTotals;
}

export interface EventProfitReport {
  single: EventProfitSection;
  parlay: EventProfitSection;
  total: BetTotals;
}

function buildSection(records: LedgerRecord[]): EventProfitSection {
  const groups = new Map<string, LedgerRecord[]>();
  for (const record of records) {
    const group = groups.get(record.events_display);
    if (group) group.push(record);
    else groups.set(record.events_display, [record]);
  }
  const rows = [...groups.keys()].sort().map((events_display) => ({
    events_display,
    ...calculateBetTotals(groups.get(events_display) ?? []),
  }));
  return { rows, subtotal: calculateBetTotals(records) };
}

/** 各賽事淨損益：單一賽事區、多賽事串關區與全部總合計。 */
export function calculateEventProfit(records: readonly LedgerRecord[]): EventProfitReport {
  const bets = records.filter((record) => record.record_type === "bet" && record.status === "settled");
  return {
    single: buildSection(bets.filter((record) => !record.is_parlay)),
    parlay: buildSection(bets.filter((record) => record.is_parlay)),
    total: calculateBetTotals(bets),
  };
}
