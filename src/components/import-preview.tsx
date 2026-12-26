import { useState } from "react";
import { BlankPayoutChoices } from "@/components/blank-payout-choices";
import { useLedger } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";
import type { BlankPayoutChoice } from "@/lib/build-import-records";
import type { NewLedgerRecord } from "@/lib/build-ledger-record";
import { formatAmount } from "@/lib/format-amount";
import { MAX_IMPORT_WRITES } from "@/lib/ledger-repository";
import type { ImportRow } from "@/lib/parse-import-rows";
import { planImport } from "@/lib/plan-import";

interface ImportPreviewProps {
  rows: ImportRow[];
  onConfirm: (records: NewLedgerRecord[], newCategories: string[]) => void;
}

/** 寫入前的預覽：對帳結果、重複筆數、合計與確認按鈕。 */
export function ImportPreview({ rows, onConfirm }: ImportPreviewProps) {
  const { records, categories } = useLedger();
  const [choices, setChoices] = useState<ReadonlyMap<number, BlankPayoutChoice>>(new Map());
  const plan = planImport(rows, records, categories.map((category) => category.name), choices);
  const { ready, mismatch, newRows, newCategories } = plan;
  const betCount = newRows.filter((row) => row.record_type === "bet").length;
  const isTooLarge = newRows.length + newCategories.length > MAX_IMPORT_WRITES;

  if (newRows.length === 0) {
    return <p role="status">這份檔案的 {rows.length} 筆都已經在帳本裡，不用再匯入。</p>;
  }

  const totals = ready && [
    ["總入金", ready.added.total_deposit],
    ["總出金", ready.added.total_withdrawal],
    ["總投注（已開獎）", ready.added.total_bet],
    ["總中獎", ready.added.total_payout],
    ["未開獎投注", ready.added.pending_bet],
    ["匯入後帳戶餘額", ready.balanceAfter],
  ] as const;

  return (
    <div className="space-y-4">
      <p>
        將匯入 <strong>{newRows.length}</strong> 筆：投注 {betCount} 筆、出入金 {newRows.length - betCount} 筆。
        {plan.duplicateCount > 0 && `另外 ${plan.duplicateCount} 筆已經在帳本裡，會略過。`}
      </p>
      {mismatch ? (
        <p role="alert" className="text-red-600">
          對帳不符：第 {mismatch.row_number} 列，Excel 的帳戶金額是 {formatAmount(mismatch.excel_balance)}，重算是{" "}
          {formatAmount(mismatch.calculated_balance)}。建議先檢查 Excel 再匯入。
        </p>
      ) : (
        <p>對帳相符：每一列重算的帳戶金額都和 Excel 相同。</p>
      )}
      {plan.unrelatedCount > 0 && (
        <p role="alert">帳本裡另有 {plan.unrelatedCount} 筆不在這份 Excel 裡，會一起算進餘額。如果是試用時輸入的，請先到明細刪除。</p>
      )}
      {newCategories.length > 0 && <p>會新增賽事：{newCategories.join("、")}</p>}
      {plan.blankRows.length > 0 && (
        <BlankPayoutChoices
          rows={plan.blankRows}
          choices={choices}
          onChoose={(rowNumber, choice) => setChoices(new Map(choices).set(rowNumber, choice))}
        />
      )}
      {totals && (
        <dl className="divide-y rounded-lg border px-4">
          {totals.map(([label, amount]) => (
            <div key={label} className="flex justify-between gap-4 py-2 last:font-semibold">
              <dt>{label}</dt>
              <dd className="tabular-nums">{formatAmount(amount)}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-muted-foreground">投注編號會重新連續編號，可能和 Excel 不同。匯入後金額不能修改，只能刪除重輸。</p>
      {isTooLarge && (
        <p role="alert" className="text-red-600">
          一次最多匯入 {MAX_IMPORT_WRITES} 筆（含新賽事），請把 Excel 分成幾份再匯入。
        </p>
      )}
      <Button
        className="h-11 w-full"
        disabled={!ready || isTooLarge}
        onClick={() => ready && onConfirm(ready.records, newCategories)}
      >
        {ready ? `確認匯入 ${newRows.length} 筆` : "請先選擇沒填中獎金額的結果"}
      </Button>
    </div>
  );
}
