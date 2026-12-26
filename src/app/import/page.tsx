"use client";

import Link from "next/link";
import { useState } from "react";
import { BackupCard } from "@/components/backup-card";
import { ImportPreview } from "@/components/import-preview";
import { useLedger } from "@/components/ledger-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { NewLedgerRecord } from "@/lib/build-ledger-record";
import { importRecords } from "@/lib/ledger-repository";
import { readImportFile, type ImportFileResult } from "@/lib/read-import-file";

type ImportStep =
  | { name: "choose" }
  | { name: "reading" }
  | { name: "read"; fileId: number; fileName: string; result: ImportFileResult }
  | { name: "saving"; count: number }
  | { name: "saved"; count: number }
  | { name: "failed" };

export default function ImportPage() {
  const { uid } = useLedger();
  const [step, setStep] = useState<ImportStep>({ name: "choose" });

  async function choose(file: File | undefined) {
    if (!file) return;
    setStep({ name: "reading" });
    setStep({ name: "read", fileId: Date.now(), fileName: file.name, result: await readImportFile(file) });
  }

  async function confirm(records: NewLedgerRecord[], newCategories: string[]) {
    setStep({ name: "saving", count: records.length });
    try {
      await importRecords(uid, records, newCategories);
      setStep({ name: "saved", count: records.length });
    } catch {
      setStep({ name: "failed" });
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <BackupCard />
      <Card>
        <CardHeader>
          <CardTitle>匯入 Excel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {step.name !== "saving" && step.name !== "saved" && (
            <label className="block space-y-2">
              <span className="block">選擇 .xlsx 檔，會讀取裡面的「明細」工作表。檔案只在這台裝置解析，不會上傳。</span>
              <Input
                type="file"
                accept=".xlsx"
                className="h-11 py-2"
                disabled={step.name === "reading"}
                onChange={(event) => {
                  void choose(event.target.files?.[0]);
                  // 清空後才能重新選擇修正過的同名檔案
                  event.target.value = "";
                }}
              />
            </label>
          )}
          {step.name === "reading" && <p role="status">正在讀取檔案…</p>}
          {step.name === "read" && <p className="font-medium break-all">檔案：{step.fileName}</p>}
          {step.name === "read" && step.result.ok && (
            <ImportPreview key={step.fileId} rows={step.result.rows} onConfirm={confirm} />
          )}
          {step.name === "read" && !step.result.ok && (
            <div role="alert" className="space-y-2 text-red-600">
              <p>{step.result.message}</p>
              <ul className="list-disc pl-5">
                {step.result.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          )}
          {step.name === "saving" && <p role="status">正在存檔 {step.count} 筆，請先不要關閉頁面…</p>}
          {step.name === "saved" && (
            <p role="status">
              已匯入 {step.count} 筆。
              <Link href="/records" className="ml-2 underline">
                查看明細
              </Link>
            </p>
          )}
          {step.name === "failed" && (
            <p role="alert" className="text-red-600">
              匯入失敗，沒有寫入任何資料。請檢查網路後重新選檔。
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
