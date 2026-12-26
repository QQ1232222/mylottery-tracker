import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, Timestamp, updateDoc, writeBatch } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const bet = {
  record_type: "bet",
  status: "pending",
  bet_date: "2026-01-05",
  sort_order: 1,
  events_array: ["NBA", "NHL"],
  events_display: "NBA/NHL",
  is_parlay: true,
  deposit_amount: 0,
  withdrawal_amount: 0,
  bet_amount: 100,
  payout_amount: null as number | null,
  created_at: Timestamp.fromMillis(0),
};
const settledBet = { ...bet, status: "settled", payout_amount: 0 };
const cashflow = {
  ...settledBet,
  record_type: "cashflow",
  events_array: [],
  events_display: "帳戶出入金",
  is_parlay: false,
  deposit_amount: 500,
  bet_amount: 0,
};
const category = { name: "NBA", created_at: Timestamp.fromMillis(0) };

let env: RulesTestEnvironment;
const dbOf = (uid: string | null) =>
  (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const record = (uid: string | null, id: string) => doc(dbOf(uid), `users/owner/ledger_records/${id}`);

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-betting-ledger",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
afterAll(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "allowed_users/owner"), {});
    await setDoc(doc(db, "allowed_users/friend"), {});
    await setDoc(doc(db, "users/owner/ledger_records/pending"), bet);
    await setDoc(doc(db, "users/owner/ledger_records/settled"), settledBet);
    await setDoc(doc(db, "users/owner/sport_categories/nba"), category);
  });
});

describe("誰能存取", () => {
  it("白名單內的本人可以讀取與刪除", async () => {
    await assertSucceeds(getDocs(collection(dbOf("owner"), "users/owner/ledger_records")));
    await assertSucceeds(deleteDoc(record("owner", "settled")));
    await assertSucceeds(deleteDoc(record("owner", "pending")));
  });

  it.each([["未登入", null], ["陌生人", "stranger"], ["白名單內的另一個人", "friend"]])(
    "%s 不能讀寫本人的帳本",
    async (_label, uid) => {
      await assertFails(getDoc(record(uid, "settled")));
      await assertFails(getDocs(collection(dbOf(uid), "users/owner/ledger_records")));
      await assertFails(setDoc(record(uid, "new"), bet));
      await assertFails(updateDoc(record(uid, "pending"), { status: "settled", payout_amount: 0 }));
      await assertFails(deleteDoc(record(uid, "settled")));
      await assertFails(getDoc(doc(dbOf(uid), "users/owner/sport_categories/nba")));
    },
  );

  it("不在白名單的人連自己的空間也不能用", async () => {
    await assertFails(setDoc(doc(dbOf("stranger"), "users/stranger/ledger_records/a"), bet));
    await assertFails(getDocs(collection(dbOf("stranger"), "users/stranger/ledger_records")));
  });

  it("白名單只能查自己，不能自行加入或列出", async () => {
    await assertSucceeds(getDoc(doc(dbOf("stranger"), "allowed_users/stranger")));
    await assertFails(getDoc(doc(dbOf("stranger"), "allowed_users/owner")));
    await assertFails(getDocs(collection(dbOf("owner"), "allowed_users")));
    await assertFails(setDoc(doc(dbOf("stranger"), "allowed_users/stranger"), {}));
    await assertFails(deleteDoc(doc(dbOf("owner"), "allowed_users/friend")));
  });

  it("未定義的路徑一律拒絕", async () => {
    await assertFails(setDoc(doc(dbOf("owner"), "users/owner"), { a: 1 }));
    await assertFails(getDoc(doc(dbOf("owner"), "other/a")));
  });
});

describe("新增紀錄", () => {
  it.each([["待輸入投注", bet], ["匯入的已結算投注", settledBet], ["純出入金", cashflow]])(
    "可新增%s",
    async (_label, data) => {
      await assertSucceeds(setDoc(record("owner", "new"), data));
    },
  );

  it.each([
    ["出入金與投注混填", { ...bet, deposit_amount: 100 }],
    ["負數金額", { ...bet, bet_amount: -1 }],
    ["小數金額", { ...bet, bet_amount: 1.5 }],
    ["待輸入卻有中獎金額", { ...bet, payout_amount: 50 }],
    ["已結算卻沒有中獎金額", { ...bet, status: "settled" }],
    ["賽事名稱與清單不符", { ...bet, events_display: "NBA" }],
    ["串關標記錯誤", { ...bet, is_parlay: false }],
    ["日期格式錯誤", { ...bet, bet_date: "2026/1/5" }],
    ["多出未定義欄位", { ...bet, note: "x" }],
    ["金額全為 0 的出入金", { ...cashflow, deposit_amount: 0 }],
  ])("擋下%s", async (_label, data) => {
    await assertFails(setDoc(record("owner", "new"), data));
  });
});

describe("Excel 整批匯入", () => {
  function importBatch(lastRecord: object) {
    const db = dbOf("owner");
    const batch = writeBatch(db);
    for (let index = 0; index < 499; index += 1) {
      batch.set(doc(db, `users/owner/ledger_records/import-${index}`), { ...settledBet, sort_order: index });
    }
    batch.set(doc(db, "users/owner/ledger_records/import-last"), lastRecord);
    return batch.commit();
  }

  it("可一次寫入 500 筆", async () => {
    await assertSucceeds(importBatch(cashflow));
  });

  it("其中一筆不合規則時全部不寫入", async () => {
    await assertFails(importBatch({ ...cashflow, bet_amount: 100 }));
    const saved = await getDocs(collection(dbOf("owner"), "users/owner/ledger_records"));
    expect(saved.size).toBe(2);
  });
});

describe("修改紀錄", () => {
  it("待輸入注單可補填中獎金額並存檔", async () => {
    await assertSucceeds(updateDoc(record("owner", "pending"), { status: "settled", payout_amount: 230 }));
  });

  it("補填時不能順便改其他欄位", async () => {
    await assertFails(updateDoc(record("owner", "pending"), { status: "settled", payout_amount: 0, bet_amount: 1 }));
    await assertFails(updateDoc(record("owner", "pending"), { payout_amount: 230 }));
  });

  it.each([
    ["中獎金額", { payout_amount: 999 }],
    ["投注金額", { bet_amount: 1 }],
    ["日期", { bet_date: "2026-01-06" }],
    ["賽事", { events_array: ["MLB"], events_display: "MLB", is_parlay: false }],
    ["狀態", { status: "pending", payout_amount: null }],
    ["順序加金額", { sort_order: 2, payout_amount: 999 }],
  ])("已存檔紀錄不能改%s", async (_label, change) => {
    await assertFails(updateDoc(record("owner", "settled"), change));
  });

  it("已存檔與待輸入紀錄都可以調整順序", async () => {
    await assertSucceeds(updateDoc(record("owner", "settled"), { sort_order: 2 }));
    await assertSucceeds(updateDoc(record("owner", "pending"), { sort_order: 3 }));
  });
});

describe("自訂賽事", () => {
  const ref = (id: string) => doc(dbOf("owner"), `users/owner/sport_categories/${id}`);
  it("可新增與刪除，不可改名", async () => {
    await assertSucceeds(setDoc(ref("mlb"), { ...category, name: "MLB" }));
    await assertFails(updateDoc(ref("nba"), { name: "NHL" }));
    await assertSucceeds(deleteDoc(ref("nba")));
  });
  it("擋下空白或含 / 的名稱", async () => {
    await assertFails(setDoc(ref("x"), { ...category, name: "" }));
    await assertFails(setDoc(ref("x"), { ...category, name: "NBA/NHL" }));
  });
});
