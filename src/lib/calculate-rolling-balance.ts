import type { LedgerRecord } from "./ledger-record-types";
import { sortLedgerRecords } from "./sort-ledger-records";

export interface LedgerRow extends LedgerRecord {
  /** 投注編號；純出入金為 null，畫面顯示 - */
  bet_number: number | null;
  /** 單筆淨損益 */
  net_profit: number;
  /** 滾動帳戶金額 */
  account_balance: number;
}

/**
 * 由全部紀錄算出明細列：動態編號、單筆淨損益與滾動帳戶金額。
 * 請傳入完整歷史；日期篩選要在計算之後進行，編號與餘額才會是真實累計值。
 */
export function calculateLedgerRows(records: readonly LedgerRecord[]): LedgerRow[] {
  let betCount = 0;
  let balance = 0;

  return sortLedgerRecords(records.filter((record) => record.status === "settled")).map((record) => {
    const isBet = record.record_type === "bet";
    const net_profit = isBet ? (record.payout_amount ?? 0) - record.bet_amount : 0;
    if (isBet) betCount += 1;
    balance += record.deposit_amount - record.withdrawal_amount + net_profit;

    return {
      ...record,
      bet_number: isBet ? betCount : null,
      net_profit,
      account_balance: balance,
    };
  });
}
