"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { LedgerRecord } from "@/lib/ledger-record-types";
import {
  subscribeToCategories,
  subscribeToRecords,
  type SportCategory,
  type SyncState,
} from "@/lib/ledger-repository";

interface LedgerContextValue {
  uid: string;
  records: LedgerRecord[];
  categories: SportCategory[];
  /** 執行寫入；失敗時顯示錯誤。畫面會先更新，雲端拒絕時自動還原。 */
  save: (write: Promise<void>) => void;
}

interface Loaded<T> {
  items: T[];
  sync: SyncState;
}

const LedgerContext = createContext<LedgerContextValue | null>(null);

export function useLedger(): LedgerContextValue {
  const value = useContext(LedgerContext);
  if (!value) throw new Error("useLedger 必須在 LedgerProvider 內使用");
  return value;
}

/** 首次一定要等到雲端資料，避免離線時把「還沒讀到」誤顯示成空帳本。 */
function keepWaiting<T>(previous: Loaded<T> | null, next: Loaded<T>): Loaded<T> | null {
  return previous === null && next.sync.fromCache ? null : next;
}

/** 即時同步目前使用者的帳本。切換帳號時請以 uid 當 key 重新掛載。 */
export function LedgerProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const [records, setRecords] = useState<Loaded<LedgerRecord> | null>(null);
  const [categories, setCategories] = useState<Loaded<SportCategory> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const onError = () => setLoadFailed(true);
    const stopRecords = subscribeToRecords(
      uid,
      (items, sync) => setRecords((previous) => keepWaiting(previous, { items, sync })),
      onError,
    );
    const stopCategories = subscribeToCategories(
      uid,
      (items, sync) => setCategories((previous) => keepWaiting(previous, { items, sync })),
      onError,
    );
    return () => {
      stopRecords();
      stopCategories();
    };
  }, [uid]);

  const save = useCallback((write: Promise<void>) => {
    setSaveFailed(false);
    write.catch(() => setSaveFailed(true));
  }, []);

  const value = useMemo(
    () => records && categories && { uid, records: records.items, categories: categories.items, save },
    [uid, records, categories, save],
  );

  if (loadFailed) {
    return (
      <div className="mx-auto max-w-sm space-y-4 px-4 py-16 text-sm">
        <p role="alert">讀不到帳本，請檢查網路後再試一次。</p>
        <Button className="h-11 w-full" onClick={() => window.location.reload()}>
          重新整理
        </Button>
      </div>
    );
  }
  if (!value || !records || !categories) {
    return (
      <p role="status" className="py-16 text-center text-sm text-muted-foreground">
        正在讀取帳本…
      </p>
    );
  }

  const offline = records.sync.fromCache || categories.sync.fromCache;
  const saving = records.sync.hasPendingWrites || categories.sync.hasPendingWrites;
  return (
    <LedgerContext value={value}>
      {saveFailed && (
        <Notice role="alert">剛才的變更沒有存成功，已還原。請再試一次。</Notice>
      )}
      {saving && offline && <Notice role="status">目前離線，變更還沒存到雲端，請先不要關閉頁面。</Notice>}
      {!saving && offline && <Notice role="status">目前離線，顯示的可能不是最新資料。</Notice>}
      {children}
    </LedgerContext>
  );
}

function Notice({ role, children }: { role: "alert" | "status"; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-4">
      <p role={role} className="rounded-lg bg-muted px-3 py-2 text-sm">
        {children}
      </p>
    </div>
  );
}
