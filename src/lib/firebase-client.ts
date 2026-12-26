import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";

// Next.js 只會替換完整寫出的 process.env.NEXT_PUBLIC_*，不可改成動態讀取
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** .env.local 的四個設定值是否都已填寫 */
export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

/** 只有 npm run dev:emulator 會開啟；正式建置一律關閉 */
export const isUsingEmulator =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "1";

export function getFirebaseServices(): { auth: Auth; db: Firestore } {
  if (getApps().length > 0) return { auth: getAuth(getApp()), db: getFirestore(getApp()) };

  const app = initializeApp(firebaseConfig);
  const services = { auth: getAuth(app), db: getFirestore(app) };
  if (isUsingEmulator) {
    connectAuthEmulator(services.auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(services.db, "127.0.0.1", 8080);
  }
  return services;
}
