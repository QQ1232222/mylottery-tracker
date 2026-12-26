import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PeriodMode, PeriodSelection } from "@/lib/select-period";

const MODES: { mode: PeriodMode; label: string }[] = [
  { mode: "all", label: "全部歷史" },
  { mode: "day", label: "單日" },
  { mode: "week", label: "單週" },
  { mode: "custom", label: "自訂" },
];

interface PeriodFilterProps {
  selection: PeriodSelection;
  onChange: (selection: PeriodSelection) => void;
}

export function PeriodFilter({ selection, onChange }: PeriodFilterProps) {
  function dateInput(field: "date" | "start" | "end", label: string) {
    return (
      <Input
        className="h-11 w-auto min-w-0 flex-1 sm:flex-none"
        type="date"
        aria-label={label}
        value={selection[field]}
        // 清空日期時保留原本的值，避免變成無效區間
        onChange={(event) => event.target.value && onChange({ ...selection, [field]: event.target.value })}
      />
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="日期範圍" className="flex gap-1">
        {MODES.map(({ mode, label }) => (
          <Button
            key={mode}
            variant={selection.mode === mode ? "default" : "outline"}
            className="h-11"
            aria-pressed={selection.mode === mode}
            onClick={() => onChange({ ...selection, mode })}
          >
            {label}
          </Button>
        ))}
      </div>
      {(selection.mode === "day" || selection.mode === "week") &&
        dateInput("date", selection.mode === "day" ? "日期" : "這一週內的任一天")}
      {selection.mode === "custom" && (
        <div className="flex w-full items-center gap-2 text-sm sm:w-auto">
          {dateInput("start", "開始日期")}
          <span>至</span>
          {dateInput("end", "結束日期")}
        </div>
      )}
    </div>
  );
}
