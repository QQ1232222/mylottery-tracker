import { cn } from "@/lib/merge-class-names";

interface ProfitTextProps {
  /** 決定顏色的損益金額 */
  amount: number;
  children: string;
  className?: string;
}

/** 虧損紅色、獲利綠色、打平不上色。 */
export function ProfitText({ amount, children, className }: ProfitTextProps) {
  return (
    <span className={cn("tabular-nums", amount < 0 && "text-red-600", amount > 0 && "text-green-700", className)}>
      {children}
    </span>
  );
}
