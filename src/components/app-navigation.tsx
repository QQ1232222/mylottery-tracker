"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/merge-class-names";

const PAGES = [
  { href: "/", label: "記帳" },
  { href: "/records", label: "明細" },
  { href: "/events", label: "賽事" },
  { href: "/summary", label: "總表" },
  { href: "/import", label: "匯入" },
];

export function AppNavigation() {
  // 網址結尾會帶 /，比對前先去掉
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  return (
    <nav aria-label="主選單" className="flex gap-1">
      {PAGES.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-11 items-center rounded-lg px-2 text-sm sm:px-3",
              active ? "bg-muted font-semibold" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
