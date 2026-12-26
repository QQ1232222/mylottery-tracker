import { calculateBetTotals } from "./calculate-bet-totals";
import { calculatePercentage } from "./calculate-percentage";
import type { LedgerRecord } from "./ledger-record-types";

export interface FinancialSummary {
  total_deposit: number;
  total_withdrawal: number;
  total_bet: number;
  total_payout: number;
  net_profit: number;
  /** 總淨損益 ÷ 累計總入金（不是總投注） */
  return_on_deposit: number;
  current_balance: number;
  pending_bet: number;
  available_balance: number;
}

/** 財務總表 9 項數據，請傳入包含待輸入區在內的全部紀錄。 */
export function calculateFinancialSummary(records: readonly LedgerRecord[]): FinancialSummary {
  let total_deposit = 0;
  let total_withdrawal = 0;
  let pending_bet = 0;
  for (const record of records) {
    if (record.status === "pending") {
      pending_bet += record.bet_amount;
      continue;
    }
    total_deposit += record.deposit_amount;
    total_withdrawal += record.withdrawal_amount;
  }

  const { total_bet, total_payout, net_profit } = calculateBetTotals(records);
  const current_balance = total_deposit - total_withdrawal + net_profit;
  return {
    total_deposit,
    total_withdrawal,
    total_bet,
    total_payout,
    net_profit,
    return_on_deposit: calculatePercentage(net_profit, total_deposit),
    current_balance,
    pending_bet,
    available_balance: current_balance - pending_bet,
  };
}
