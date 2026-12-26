// 在本機模擬器測試 firestore.rules。demo- 開頭的專案代號只會在本機運作，不會連到正式資料庫。
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const jreRoot = path.resolve(".tools", "jre21");
const env = { ...process.env };
if (existsSync(jreRoot)) {
  const pathKey = Object.keys(env).find((key) => key.toLowerCase() === "path") ?? "PATH";
  const javaBin = path.join(jreRoot, readdirSync(jreRoot)[0], "bin");
  env[pathKey] = `${javaBin}${path.delimiter}${env[pathKey]}`;
}

const command =
  'npx --yes firebase-tools@15.40.0 emulators:exec --only firestore --project demo-rules-test "npx vitest run --config vitest.rules.config.ts"';
const result = spawnSync(command, { stdio: "inherit", shell: true, env });
process.exit(result.status ?? 1);
