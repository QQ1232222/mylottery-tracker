/** 以使用者裝置的時區取得今日日期（YYYY-MM-DD）。不可用 toISOString，台灣早上 8 點前會變成前一天。 */
export function getTodayDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
