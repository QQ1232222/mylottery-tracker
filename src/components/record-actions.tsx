import { ArrowDown, ArrowUp } from "lucide-react";
import { DeleteRecordButton } from "@/components/delete-record-button";
import { useLedger } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";
import type { LedgerRecord } from "@/lib/ledger-record-types";
import { updateSortOrders } from "@/lib/ledger-repository";
import { moveRecordWithinDay } from "@/lib/move-record-within-day";

// 明細最新的在最上面，所以往上移等於排到當天較晚的位置
const DIRECTIONS = [
  { direction: "later", label: "上移", Icon: ArrowUp },
  { direction: "earlier", label: "下移", Icon: ArrowDown },
] as const;

/** 同日上移、下移與刪除。已存檔紀錄沒有編輯功能。 */
export function RecordActions({ record }: { record: LedgerRecord }) {
  const { uid, records, save } = useLedger();
  return (
    <div className="flex justify-end">
      {DIRECTIONS.map(({ direction, label, Icon }) => {
        const changes = moveRecordWithinDay(records, record.id, direction);
        return (
          <Button
            key={direction}
            variant="ghost"
            className="size-11 md:size-8"
            disabled={changes.length === 0}
            aria-label={`${label} ${record.bet_date} ${record.events_display}`}
            onClick={() => save(updateSortOrders(uid, changes))}
          >
            <Icon aria-hidden />
          </Button>
        );
      })}
      <DeleteRecordButton record={record} />
    </div>
  );
}
