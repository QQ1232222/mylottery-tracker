"use client";

import type { ReactNode } from "react";
import { AccountBadge } from "@/components/account-badge";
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
            <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
              <AppNavigation />
              <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
                <AccountBadge name={user.displayName} photoUrl={user.photoURL} />
                <Button variant="outline" className="h-9" onClick={signOutUser}>
                  登出
                </Button>
              </div>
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
