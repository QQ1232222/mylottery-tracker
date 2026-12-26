import type { ImportRow } from "./parse-import-rows";

export interface BalanceMismatch {
  row_number: number;
  excel_balance: number;
  calculated_balance: number;
}

/**
 * 依 Excel 的列順序重算帳戶金額，回傳第一個不一致的列；全部相符時回傳 null。
 * 沒填的中獎金額在這裡先當 0，與 Excel 公式的算法相同，不影響實際匯入的內容。
 */
export function findBalanceMismatch(rows: readonly ImportRow[]): BalanceMismatch | null {
  let calculated_balance = 0;
  for (const row of rows) {
    calculated_balance +=
      row.deposit_amount - row.withdrawal_amount - row.bet_amount + (row.payout_amount ?? 0);
    if (row.excel_balance !== null && row.excel_balance !== calculated_balance) {
      return { row_number: row.row_number, excel_balance: row.excel_balance, calculated_balance };
    }
  }
  return null;
}
