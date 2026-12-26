/** 帳本紀錄型別，欄位名稱與 docs/SPEC.md「陸」章一致。 */
export type RecordType = "cashflow" | "bet";
export type RecordStatus = "pending" | "settled";

export interface LedgerRecord {
  id: string;
  record_type: RecordType;
  status: RecordStatus;
  /** 格式 YYYY-MM-DD */
  bet_date: string;
  /** 同日排序權重，越小越前面 */
  sort_order: number;
  events_array: string[];
  events_display: string;
  is_parlay: boolean;
  deposit_amount: number;
  withdrawal_amount: number;
  bet_amount: number;
  /** 待輸入區為 null */
  payout_amount: number | null;
  /** 建立時間（毫秒） */
  created_at: number;
}

export const CASHFLOW_DISPLAY_NAME = "帳戶出入金";
