import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// Next.js 只會替換完整寫出的 process.env.NEXT_PUBLIC_*，不可改成動態讀取
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** .env.local 的四個設定值是否都已填寫 */
export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

export function getFirebaseServices(): { auth: Auth; db: Firestore } {
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return { auth: getAuth(app), db: getFirestore(app) };
}
