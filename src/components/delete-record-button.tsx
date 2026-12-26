import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useLedger } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";
import { formatAmount } from "@/lib/format-amount";
import type { LedgerRecord } from "@/lib/ledger-record-types";
import { deleteRecord } from "@/lib/ledger-repository";

function describeAmount(record: LedgerRecord): string {
  if (record.record_type === "bet") return `投注 ${formatAmount(record.bet_amount)}`;
  const parts = [];
  if (record.deposit_amount > 0) parts.push(`入金 ${formatAmount(record.deposit_amount)}`);
  if (record.withdrawal_amount > 0) parts.push(`出金 ${formatAmount(record.withdrawal_amount)}`);
  return parts.join("、");
}

export function DeleteRecordButton({ record }: { record: LedgerRecord }) {
  const { uid, save } = useLedger();
  const summary = `${record.bet_date}　${record.events_display}　${describeAmount(record)}`;
  return (
    <ConfirmDialog
      trigger={
        <Button variant="ghost" className="size-11 md:size-8" aria-label={`刪除 ${summary}`}>
          <Trash2 aria-hidden />
        </Button>
      }
      title="刪除這筆紀錄？"
      description={
        <>
          <p>{summary}</p>
          <p>刪除後無法復原，要再輸入一次。</p>
        </>
      }
      confirmLabel="刪除"
      destructive
      onConfirm={() => save(deleteRecord(uid, record.id))}
    />
  );
}
