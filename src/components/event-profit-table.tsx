import { Fragment } from "react";
import { ProfitText } from "@/components/profit-text";
import type { BetTotals } from "@/lib/calculate-bet-totals";
import type { EventProfitReport, EventProfitSection } from "@/lib/calculate-event-profit";
import { formatAmount } from "@/lib/format-amount";
import { cn } from "@/lib/merge-class-names";

const AMOUNT_COLUMNS = ["投注金額", "中獎金額", "淨損益", "淨利潤"];
const CELL = "px-2 py-2.5 sm:px-4";

/** 手機寬度不足時，只在 / 後面換行，不把賽事名稱從中間切斷。 */
function EventName({ name }: { name: string }) {
  return name.split("/").map((part, index) => (
    <Fragment key={part}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      <span className="whitespace-nowrap">{part}</span>
    </Fragment>
  ));
}

function TotalsRow({ name, totals, className }: { name: string; totals: BetTotals; className?: string }) {
  return (
    <tr className={className}>
      <th scope="row" className={cn(CELL, "text-left [font-weight:inherit]")}>
        <EventName name={name} />
      </th>
      <td className={cn(CELL, "text-right")}>{formatAmount(totals.total_bet)}</td>
      <td className={cn(CELL, "text-right")}>{formatAmount(totals.total_payout)}</td>
      <td className={cn(CELL, "text-right")}>
        <ProfitText amount={totals.net_profit}>{formatAmount(totals.net_profit)}</ProfitText>
      </td>
      <td className={cn(CELL, "text-right")}>
        <ProfitText amount={totals.net_profit}>{`${totals.return_on_bet}%`}</ProfitText>
      </td>
    </tr>
  );
}

function SectionRows({ title, section }: { title: string; section: EventProfitSection }) {
  return (
    <tbody className="divide-y border-b">
      <tr className="bg-muted">
        <th scope="rowgroup" colSpan={5} className={cn(CELL, "text-left font-medium")}>
          {title}
        </th>
      </tr>
      {section.rows.length === 0 && (
        <tr>
          <td colSpan={5} className={cn(CELL, "text-muted-foreground")}>
            這段期間沒有紀錄。
          </td>
        </tr>
      )}
      {section.rows.map((row) => (
        <TotalsRow key={row.events_display} name={row.events_display} totals={row} />
      ))}
      <TotalsRow name="小計" totals={section.subtotal} className="font-semibold" />
    </tbody>
  );
}

/** 各賽事淨損益：單一賽事區、跨賽事串關區與總合計。 */
export function EventProfitTable({ report }: { report: EventProfitReport }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm tabular-nums">
        <thead className="border-b text-muted-foreground">
          <tr>
            <th scope="col" className={cn(CELL, "text-left font-medium")}>
              賽事
            </th>
            {AMOUNT_COLUMNS.map((name) => (
              <th key={name} scope="col" className={cn(CELL, "text-right font-medium whitespace-nowrap")}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <SectionRows title="單一賽事" section={report.single} />
        <SectionRows title="多賽事串關" section={report.parlay} />
        <tfoot className="bg-muted">
          <TotalsRow name="全部合計" totals={report.total} className="font-semibold" />
        </tfoot>
      </table>
    </div>
  );
}
