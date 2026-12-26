import { useState, type FormEvent } from "react";
import { EventPicker } from "@/components/event-picker";
import { useLedger } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { buildLedgerRecord } from "@/lib/build-ledger-record";
import { getTodayDate } from "@/lib/get-today-date";
import { addRecord } from "@/lib/ledger-repository";

const EMPTY_AMOUNTS = { deposit: "", withdrawal: "", bet: "" };
const AMOUNT_FIELDS = [
  { name: "bet", label: "投注金額" },
  { name: "deposit", label: "入金" },
  { name: "withdrawal", label: "出金" },
] as const;

export function RecordEntryForm() {
  const { uid, records, save } = useLedger();
  const [betDate, setBetDate] = useState(() => getTodayDate());
  const [events, setEvents] = useState<string[]>([]);
  const [amounts, setAmounts] = useState(EMPTY_AMOUNTS);
  const [feedback, setFeedback] = useState<{ isError: boolean; text: string } | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = buildLedgerRecord({ bet_date: betDate, events, ...amounts }, records);
    if (!result.ok) {
      setFeedback({ isError: true, text: result.error });
      return;
    }
    save(addRecord(uid, result.record));
    setAmounts(EMPTY_AMOUNTS);
    setEvents([]);
    const text = result.record.status === "pending" ? "已放進待輸入區，開獎後再填中獎金額。" : "出入金已存檔。";
    setFeedback({ isError: false, text });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>新增紀錄</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={submit} noValidate>
          <label className="block space-y-2 text-sm font-medium">
            <span>日期</span>
            <Input className="h-11" type="date" value={betDate} onChange={(event) => setBetDate(event.target.value)} />
          </label>
          <EventPicker selected={events} onChange={setEvents} />
          <div className="grid grid-cols-3 gap-3">
            {AMOUNT_FIELDS.map(({ name, label }) => (
              <label key={name} className="block space-y-2 text-sm font-medium">
                <span>{label}</span>
                <Input
                  className="h-11"
                  inputMode="numeric"
                  autoComplete="off"
                  value={amounts[name]}
                  onChange={(event) => setAmounts({ ...amounts, [name]: event.target.value })}
                />
              </label>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">只填入金或出金時不用選賽事。</p>
          {feedback && (
            <p role={feedback.isError ? "alert" : "status"} className={feedback.isError ? "text-sm text-red-600" : "text-sm"}>
              {feedback.text}
            </p>
          )}
          <Button type="submit" className="h-11 w-full">
            存檔
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
