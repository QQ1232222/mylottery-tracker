"use client";

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { doc, getDocFromServer } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { describeSignInError } from "./describe-sign-in-error";
import { getFirebaseServices, isFirebaseConfigured } from "./firebase-client";

export type AuthSession =
  | { status: "not-configured" }
  | { status: "loading" }
  | { status: "signed-out"; message: string | null }
  | { status: "check-failed" }
  | { status: "authorized"; user: User };

const NOT_ALLOWED_MESSAGE = "此帳號未獲授權，已自動登出。";

/** 管理 Google 登入狀態，並確認帳號是否在白名單內。真正的資料保護由 firestore.rules 負責。 */
export function useAuthSession() {
  const [session, setSession] = useState<AuthSession>({
    status: isFirebaseConfigured ? "loading" : "not-configured",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const { auth, db } = getFirebaseServices();
    let active = true;
    let rejected = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setSession({ status: "signed-out", message: rejected ? NOT_ALLOWED_MESSAGE : null });
        return;
      }
      rejected = false;
      setSession({ status: "loading" });
      try {
        const entry = await getDocFromServer(doc(db, "allowed_users", user.uid));
        // 查詢期間可能已登出或切換帳號，舊結果不可採用
        if (!active || auth.currentUser?.uid !== user.uid) return;
        if (entry.exists()) {
          setSession({ status: "authorized", user });
        } else {
          rejected = true;
          await signOut(auth);
        }
      } catch {
        // 斷線或規則尚未部署，不可當成「未獲授權」
        if (active && auth.currentUser?.uid === user.uid) setSession({ status: "check-failed" });
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [attempt]);

  const signIn = useCallback(async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(getFirebaseServices().auth, provider);
    } catch (error) {
      setSession({ status: "signed-out", message: describeSignInError(error) });
    }
  }, []);

  const signOutUser = useCallback(() => signOut(getFirebaseServices().auth), []);

  const retry = useCallback(() => {
    setSession({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  return { session, signIn, signOutUser, retry };
}
