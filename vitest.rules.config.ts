import { defineConfig } from "vitest/config";

// 需搭配 Firestore 模擬器，請用 npm run test:rules 執行
export default defineConfig({ test: { include: ["tests/firestore-rules/**/*.test.ts"] } });
