/**
 * 計算整數百分比；分母為 0 時回傳 0。
 * 遇 .5 一律往遠離 0 的方向進位（-38.5% → -39%），與 Excel 的 ROUND 相同。
 */
export function calculatePercentage(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  // 先乘再除，避免 0.285 * 100 這類浮點誤差影響進位
  const percentage = (numerator * 100) / denominator;
  const rounded = Math.round(Math.abs(percentage));
  return percentage < 0 && rounded !== 0 ? -rounded : rounded;
}
