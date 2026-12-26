// 啟動本機 Firebase 模擬器後執行指令。demo- 開頭的專案代號只會在本機運作，不會連到正式資料庫。
// 用法：node scripts/run-with-emulator.mjs <rules-tests | dev>
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const TASKS = {
  "rules-tests": { emulators: "firestore", command: "npx vitest run --config vitest.rules.config.ts" },
  dev: { emulators: "auth,firestore", command: "node scripts/seed-emulator-user.mjs && npx next dev" },
};
const task = TASKS[process.argv[2]];
if (!task) throw new Error("請指定 rules-tests 或 dev");

const projectId = "demo-betting-ledger";
const env = {
  ...process.env,
  // 覆蓋 .env.local，確保不會用到正式專案
  NEXT_PUBLIC_USE_FIREBASE_EMULATOR: "1",
  NEXT_PUBLIC_FIREBASE_API_KEY: "demo",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "localhost",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
  NEXT_PUBLIC_FIREBASE_APP_ID: "demo",
};
const jreRoot = path.resolve(".tools", "jre21");
if (existsSync(jreRoot)) {
  const pathKey = Object.keys(env).find((key) => key.toLowerCase() === "path") ?? "PATH";
  env[pathKey] = `${path.join(jreRoot, readdirSync(jreRoot)[0], "bin")}${path.delimiter}${env[pathKey]}`;
}

const result = spawnSync(
  `npx --yes firebase-tools@15.40.0 emulators:exec --only ${task.emulators} --project ${projectId} "${task.command}"`,
  { stdio: "inherit", shell: true, env },
);
process.exit(result.status ?? 1);
