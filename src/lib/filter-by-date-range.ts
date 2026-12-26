export interface DateRange {
  /** 起日（含），格式 YYYY-MM-DD */
  start: string;
  /** 迄日（含），格式 YYYY-MM-DD */
  end: string;
}

/** 取得指定日期所在的單週區間，週一為第一天、週日為最後一天。 */
export function getWeekRange(date: string): DateRange {
  const day = new Date(`${date}T00:00:00Z`);
  const daysSinceMonday = (day.getUTCDay() + 6) % 7;
  day.setUTCDate(day.getUTCDate() - daysSinceMonday);
  const start = day.toISOString().slice(0, 10);
  day.setUTCDate(day.getUTCDate() + 6);
  return { start, end: day.toISOString().slice(0, 10) };
}

/** 篩選日期區間；range 為 null 代表全部歷史。 */
export function filterByDateRange<T extends { bet_date: string }>(
  records: readonly T[],
  range: DateRange | null,
): T[] {
  if (range === null) return [...records];
  return records.filter(({ bet_date }) => bet_date >= range.start && bet_date <= range.end);
}
