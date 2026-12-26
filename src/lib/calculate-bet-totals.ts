import { calculatePercentage } from "./calculate-percentage";
import type { LedgerRecord } from "./ledger-record-types";

export interface BetTotals {
  total_bet: number;
  total_payout: number;
  net_profit: number;
  /** 淨損益 ÷ 總投注金額（不是總入金） */
  return_on_bet: number;
}

/** 已結算投注的合計；自動排除純出入金與待輸入區注單。明細頁區間小計與賽事損益頁共用。 */
export function calculateBetTotals(records: readonly LedgerRecord[]): BetTotals {
  let total_bet = 0;
  let total_payout = 0;
  for (const record of records) {
    if (record.record_type !== "bet" || record.status !== "settled") continue;
    total_bet += record.bet_amount;
    total_payout += record.payout_amount ?? 0;
  }
  const net_profit = total_payout - total_bet;
  return {
    total_bet,
    total_payout,
    net_profit,
    return_on_bet: calculatePercentage(net_profit, total_bet),
  };
}
