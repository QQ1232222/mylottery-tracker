/** 檢查新賽事名稱，沒問題時回傳 null。 */
export function validateCategoryName(name: string, existing: readonly string[]): string | null {
  const trimmed = name.trim();
  if (trimmed === "") return "請輸入賽事名稱。";
  if (trimmed.length > 30) return "賽事名稱最多 30 個字。";
  if (trimmed.includes("/")) return "賽事名稱不能有 / ，跨賽事串關請直接選多個賽事。";
  const isDuplicate = existing.some((item) => item.toLowerCase() === trimmed.toLowerCase());
  return isDuplicate ? "這個賽事已經在選單裡了。" : null;
}
