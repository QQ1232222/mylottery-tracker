"use client";

import type { ReactNode } from "react";
import { AppNavigation } from "@/components/app-navigation";
import { AuthGate } from "@/components/auth-gate";
import { LedgerProvider } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";

/** 登入後的共用外框：導覽、登出與帳本資料。 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      {({ user, signOutUser }) => (
        <>
          <header className="border-b">
            <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
              <AppNavigation />
              <span className="ml-auto hidden truncate text-sm text-muted-foreground sm:block">{user.email}</span>
              <Button variant="outline" className="ml-auto h-9 sm:ml-0" onClick={signOutUser}>
                登出
              </Button>
            </div>
          </header>
          <LedgerProvider key={user.uid} uid={user.uid}>
            {children}
          </LedgerProvider>
        </>
      )}
    </AuthGate>
  );
}
