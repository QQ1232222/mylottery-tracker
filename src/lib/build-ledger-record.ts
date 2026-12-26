import { CASHFLOW_DISPLAY_NAME, type LedgerRecord } from "./ledger-record-types";
import { normalizeEventNames } from "./normalize-event-names";
import { parseAmount } from "./parse-amount";

export type NewLedgerRecord = Omit<LedgerRecord, "id" | "created_at">;

export interface LedgerFormInput {
  bet_date: string;
  events: string[];
  deposit: string;
  withdrawal: string;
  bet: string;
}

export type BuildResult = { ok: true; record: NewLedgerRecord } | { ok: false; error: string };

const fail = (error: string): BuildResult => ({ ok: false, error });

/** 新紀錄排在當天最後（包含待輸入區的注單）。 */
export function getNextSortOrder(records: readonly LedgerRecord[], bet_date: string): number {
  return records.reduce(
    (max, record) => (record.bet_date === bet_date ? Math.max(max, record.sort_order) : max),
    0,
  ) + 1;
}

/** 依輸入內容自動分流：純出入金直接存檔，投注先進待輸入區；兩者混填則擋下。 */
export function buildLedgerRecord(input: LedgerFormInput, existing: readonly LedgerRecord[]): BuildResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.bet_date)) return fail("請選擇日期。");

  const amounts = [input.deposit, input.withdrawal, input.bet].map(parseAmount);
  if (amounts.includes("invalid")) return fail("金額請填 0 以上的整數。");
  const [deposit_amount, withdrawal_amount, bet_amount] = amounts.map((amount) =>
    typeof amount === "number" ? amount : 0,
  );

  const hasCashflow = deposit_amount > 0 || withdrawal_amount > 0;
  if (hasCashflow && bet_amount > 0) return fail("出入金和投注不能填在同一筆，請分成兩筆輸入。");
  if (!hasCashflow && bet_amount === 0) return fail("請填入金、出金或投注金額。");

  const common = {
    bet_date: input.bet_date,
    sort_order: getNextSortOrder(existing, input.bet_date),
    deposit_amount,
    withdrawal_amount,
    bet_amount,
  };
  if (hasCashflow) {
    return {
      ok: true,
      record: {
        ...common,
        record_type: "cashflow",
        status: "settled",
        events_array: [],
        events_display: CASHFLOW_DISPLAY_NAME,
        is_parlay: false,
        payout_amount: 0,
      },
    };
  }
  if (input.events.length === 0) return fail("請至少選擇一個賽事。");
  return {
    ok: true,
    record: {
      ...common,
      record_type: "bet",
      status: "pending",
      ...normalizeEventNames(input.events),
      payout_amount: null,
    },
  };
}
