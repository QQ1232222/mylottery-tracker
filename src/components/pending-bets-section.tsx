import { useLedger } from "@/components/ledger-provider";
import { PendingBetRow } from "@/components/pending-bet-row";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { sortLedgerRecords } from "@/lib/sort-ledger-records";

export function PendingBetsSection() {
  const { records } = useLedger();
  const pending = sortLedgerRecords(records.filter((record) => record.status === "pending"));

  return (
    <Card>
      <CardHeader>
        <CardTitle>中獎金額待輸入（{pending.length}）</CardTitle>
      </CardHeader>
      <CardContent>
        {pending.length === 0 ? (
          <p className="text-muted-foreground">目前沒有等待開獎的注單。</p>
        ) : (
          <ul className="divide-y">
            {pending.map((record) => (
              <PendingBetRow key={record.id} record={record} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
