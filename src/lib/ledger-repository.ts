import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type QuerySnapshot,
} from "firebase/firestore";
import type { NewLedgerRecord } from "./build-ledger-record";
import { getFirebaseServices } from "./firebase-client";
import type { LedgerRecord } from "./ledger-record-types";
import type { SortOrderChange } from "./move-record-within-day";

export interface SportCategory {
  id: string;
  name: string;
}

export interface SyncState {
  /** 資料來自本機暫存，尚未與雲端確認 */
  fromCache: boolean;
  /** 有變更還沒寫入雲端 */
  hasPendingWrites: boolean;
}

const recordsOf = (uid: string) => collection(getFirebaseServices().db, "users", uid, "ledger_records");
const categoriesOf = (uid: string) => collection(getFirebaseServices().db, "users", uid, "sport_categories");

const syncStateOf = ({ metadata }: QuerySnapshot): SyncState => ({
  fromCache: metadata.fromCache,
  hasPendingWrites: metadata.hasPendingWrites,
});

export function subscribeToRecords(
  uid: string,
  onData: (records: LedgerRecord[], sync: SyncState) => void,
  onError: () => void,
) {
  return onSnapshot(
    recordsOf(uid),
    { includeMetadataChanges: true },
    (snapshot) => {
      const records = snapshot.docs.map((item) => {
        const data = item.data();
        return { ...data, id: item.id, created_at: (data.created_at as Timestamp).toMillis() } as LedgerRecord;
      });
      onData(records, syncStateOf(snapshot));
    },
    onError,
  );
}

export function subscribeToCategories(
  uid: string,
  onData: (categories: SportCategory[], sync: SyncState) => void,
  onError: () => void,
) {
  return onSnapshot(
    categoriesOf(uid),
    { includeMetadataChanges: true },
    (snapshot) => {
      const categories = snapshot.docs.map((item) => ({ id: item.id, name: String(item.data().name) }));
      onData(categories.sort((a, b) => (a.name < b.name ? -1 : 1)), syncStateOf(snapshot));
    },
    onError,
  );
}

export const addRecord = (uid: string, record: NewLedgerRecord) =>
  setDoc(doc(recordsOf(uid)), { ...record, created_at: Timestamp.now() });

export const settleRecord = (uid: string, id: string, payout_amount: number) =>
  updateDoc(doc(recordsOf(uid), id), { status: "settled", payout_amount });

export const deleteRecord = (uid: string, id: string) => deleteDoc(doc(recordsOf(uid), id));

export function updateSortOrders(uid: string, changes: readonly SortOrderChange[]) {
  const batch = writeBatch(getFirebaseServices().db);
  for (const { id, sort_order } of changes) batch.update(doc(recordsOf(uid), id), { sort_order });
  return batch.commit();
}

export const addCategory = (uid: string, name: string) =>
  setDoc(doc(categoriesOf(uid)), { name: name.trim(), created_at: Timestamp.now() });

export const deleteCategory = (uid: string, id: string) => deleteDoc(doc(categoriesOf(uid), id));

/** 單次匯入上限，配合 Firestore 整批寫入的限制 */
export const MAX_IMPORT_WRITES = 500;

/** 整批寫入匯入的紀錄與新賽事，全部成功或全部不寫入。 */
export function importRecords(uid: string, records: readonly NewLedgerRecord[], newCategories: readonly string[]) {
  const batch = writeBatch(getFirebaseServices().db);
  const created_at = Timestamp.now();
  for (const record of records) batch.set(doc(recordsOf(uid)), { ...record, created_at });
  for (const name of newCategories) batch.set(doc(categoriesOf(uid)), { name, created_at });
  return batch.commit();
}
