const amountFormatter = new Intl.NumberFormat("en-US");

/** 金額加上千分位，例如 -5000 → -5,000 */
export function formatAmount(amount: number): string {
  return amountFormatter.format(amount);
}
