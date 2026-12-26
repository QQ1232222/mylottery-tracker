import type { BlankPayoutChoice } from "@/lib/build-import-records";
import { formatAmount } from "@/lib/format-amount";
import type { ImportRow } from "@/lib/parse-import-rows";

const OPTIONS: { value: BlankPayoutChoice; label: string }[] = [
  { value: "lost", label: "沒中（存成 0）" },
  { value: "pending", label: "還沒開獎" },
];

interface BlankPayoutChoicesProps {
  rows: ImportRow[];
  choices: ReadonlyMap<number, BlankPayoutChoice>;
  onChoose: (rowNumber: number, choice: BlankPayoutChoice) => void;
}

/** 讓使用者決定中獎金額空白的注單要怎麼處理。 */
export function BlankPayoutChoices({ rows, choices, onChoose }: BlankPayoutChoicesProps) {
  return (
    <section className="space-y-3 rounded-lg border p-4">
      <h2 className="font-medium">有 {rows.length} 筆沒填中獎金額，請選擇結果</h2>
      {rows.map((row) => (
        <fieldset key={row.row_number} className="space-y-1">
          <legend>
            第 {row.row_number} 列　{row.bet_date}　{row.events_display}　投注 {formatAmount(row.bet_amount)}
          </legend>
          <div className="flex flex-wrap gap-x-6">
            {OPTIONS.map(({ value, label }) => (
              <label key={value} className="flex h-11 cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  className="size-4 accent-primary"
                  name={`payout-${row.row_number}`}
                  checked={choices.get(row.row_number) === value}
                  onChange={() => onChoose(row.row_number, value)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </section>
  );
}
