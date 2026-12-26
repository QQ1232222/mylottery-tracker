import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DeleteRecordButton } from "@/components/delete-record-button";
import { useLedger } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatAmount } from "@/lib/format-amount";
import type { LedgerRecord } from "@/lib/ledger-record-types";
import { settleRecord } from "@/lib/ledger-repository";
import { parseAmount } from "@/lib/parse-amount";

export function PendingBetRow({ record }: { record: LedgerRecord }) {
  const { uid, save } = useLedger();
  const [payoutText, setPayoutText] = useState("");
  const payout = parseAmount(payoutText);
  const isReady = typeof payout === "number";
  const profit = isReady ? payout - record.bet_amount : 0;

  return (
    <li className="space-y-2 py-4 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{record.events_display}</p>
          <p className="text-muted-foreground">
            {record.bet_date}　投注 {formatAmount(record.bet_amount)}
          </p>
        </div>
        <DeleteRecordButton record={record} />
      </div>
      <div className="flex gap-2">
        <Input
          className="h-11"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`${record.events_display} 的中獎金額`}
          placeholder="中獎金額，沒中填 0"
          value={payoutText}
          onChange={(event) => setPayoutText(event.target.value)}
        />
        <ConfirmDialog
          trigger={
            <Button className="h-11" disabled={!isReady}>
              確認
            </Button>
          }
          title="確認中獎金額？"
          description={
            <>
              <p>
                {record.events_display}　投注 {formatAmount(record.bet_amount)}，中獎 {formatAmount(isReady ? payout : 0)}
              </p>
              <p className="font-semibold text-foreground">
                {profit === 0 ? "沒賺沒賠" : profit > 0 ? `賺 ${formatAmount(profit)}` : `賠 ${formatAmount(-profit)}`}
              </p>
              <p>存檔後金額不能修改，只能刪除重輸。</p>
            </>
          }
          confirmLabel="存檔"
          onConfirm={() => isReady && save(settleRecord(uid, record.id, payout))}
        />
      </div>
      {payout === "invalid" && (
        <p role="alert" className="text-red-600">
          請填 0 以上的整數。
        </p>
      )}
    </li>
  );
}
