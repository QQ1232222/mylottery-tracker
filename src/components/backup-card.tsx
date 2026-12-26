"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { useLedger } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { downloadLedgerBackup } from "@/lib/download-ledger-backup";
import { getTodayDate } from "@/lib/get-today-date";

type BackupStatus = "idle" | "working" | "done" | "failed";

export function BackupCard() {
  const { records } = useLedger();
  const [status, setStatus] = useState<BackupStatus>("idle");

  async function download() {
    setStatus("working");
    try {
      await downloadLedgerBackup(records, getTodayDate());
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>匯出備份</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p>把全部 {records.length} 筆紀錄存成 Excel，包含還沒開獎的注單。之後可以用下面的「匯入 Excel」還原。</p>
        <Button className="h-11 w-full" disabled={records.length === 0 || status === "working"} onClick={download}>
          <Download aria-hidden />
          {status === "working" ? "正在產生檔案…" : "下載 Excel 備份"}
        </Button>
        {status === "done" && <p role="status">已產生備份檔，請到「下載」資料夾查看。</p>}
        {status === "failed" && (
          <p role="alert" className="text-red-600">
            備份失敗，請檢查網路後再試一次。
          </p>
        )}
      </CardContent>
    </Card>
  );
}
