export interface NormalizedEvents {
  events_array: string[];
  events_display: string;
  is_parlay: boolean;
}

/**
 * 去除空白與重複後，依字元編碼排序並以 / 串接。
 * 刻意不用 localeCompare：不同瀏覽器的中文排序可能不同，會讓同一組合變成兩列。
 */
export function normalizeEventNames(names: readonly string[]): NormalizedEvents {
  const cleaned = names.map((name) => name.trim()).filter((name) => name !== "");
  if (cleaned.length === 0) throw new Error("請至少選擇一個賽事");
  if (cleaned.some((name) => name.includes("/"))) throw new Error("賽事名稱不可包含 / 字元");

  const events_array = [...new Set(cleaned)].sort();
  return {
    events_array,
    events_display: events_array.join("/"),
    is_parlay: events_array.length >= 2,
  };
}
