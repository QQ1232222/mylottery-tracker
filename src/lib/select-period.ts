import { getWeekRange, type DateRange } from "./filter-by-date-range";

export type PeriodMode = "all" | "day" | "week" | "custom";

export interface PeriodSelection {
  mode: PeriodMode;
  /** 單日與單週使用的日期 */
  date: string;
  start: string;
  end: string;
}

/** 將畫面上的篩選條件轉成日期區間；全部歷史回傳 null。自訂起迄顛倒時自動對調。 */
export function toDateRange({ mode, date, start, end }: PeriodSelection): DateRange | null {
  switch (mode) {
    case "all":
      return null;
    case "day":
      return { start: date, end: date };
    case "week":
      return getWeekRange(date);
    case "custom":
      return start <= end ? { start, end } : { start: end, end: start };
  }
}

/** 預設顯示全部歷史，切換到其他範圍時從今天開始。 */
export function createDefaultPeriod(today: string): PeriodSelection {
  return { mode: "all", date: today, start: today, end: today };
}
