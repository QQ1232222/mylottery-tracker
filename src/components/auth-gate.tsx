"use client";

import type { ReactNode } from "react";
import { SignInScreen } from "@/components/sign-in-screen";
import { Button } from "@/components/ui/button";
import { useAuthSession } from "@/lib/use-auth-session";

function StatusScreen({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-4 px-4 text-sm">
      {children}
    </main>
  );
}

/** 只有白名單內的帳號登入後才會顯示內容。 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { session, signIn, signOutUser, retry } = useAuthSession();

  switch (session.status) {
    case "not-configured":
      return (
        <StatusScreen>
          <h1 className="text-lg font-semibold">還沒填 Firebase 設定</h1>
          <p>請在專案資料夾的 .env.local 填入四個設定值，存檔後重新整理。</p>
        </StatusScreen>
      );
    case "loading":
      return (
        <StatusScreen>
          <p role="status" className="text-center text-muted-foreground">
            正在確認登入狀態…
          </p>
        </StatusScreen>
      );
    case "signed-out":
      return <SignInScreen message={session.message} onSignIn={signIn} />;
    case "check-failed":
      return (
        <StatusScreen>
          <h1 className="text-lg font-semibold">無法確認帳號權限</h1>
          <p>請檢查網路連線，並確認 Firestore 安全規則已經啟用。</p>
          <Button className="h-11" onClick={retry}>
            再試一次
          </Button>
          <Button className="h-11" variant="outline" onClick={signOutUser}>
            登出
          </Button>
        </StatusScreen>
      );
    case "authorized":
      return (
        <>
          <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-4 pt-4 text-sm">
            <span className="truncate text-muted-foreground">{session.user.email}</span>
            <Button variant="outline" onClick={signOutUser}>
              登出
            </Button>
          </header>
          {children}
        </>
      );
  }
}
