const MAX_AMOUNT = 999_999_999;

/**
 * 解析金額輸入，允許千分位逗號。空白回傳 "empty"，不是 0 以上整數則回傳 "invalid"。
 * 空白與 0 刻意分開：中獎金額空白代表還沒填，不能當成未中獎。
 */
export function parseAmount(text: string): number | "empty" | "invalid" {
  const cleaned = text.trim().replaceAll(",", "");
  if (cleaned === "") return "empty";
  if (!/^\d+$/.test(cleaned)) return "invalid";
  const amount = Number(cleaned);
  return amount <= MAX_AMOUNT ? amount : "invalid";
}
