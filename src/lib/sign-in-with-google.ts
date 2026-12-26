import { GoogleAuthProvider, signInWithCredential, signInWithPopup } from "firebase/auth";
import { getFirebaseServices, isUsingEmulator } from "./firebase-client";

export async function signInWithGoogle(): Promise<void> {
  const { auth } = getFirebaseServices();
  // 直接寫出 NODE_ENV，正式建置才會整段移除
  if (process.env.NODE_ENV === "development" && isUsingEmulator) {
    // 模擬登入的虛構帳號，需與 scripts/seed-emulator-user.mjs 相同
    const testAccount = {
      sub: "test-owner",
      email: "owner@example.com",
      email_verified: true,
      name: "測試帳號",
      picture: "http://localhost:3000/favicon.ico",
    };
    await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify(testAccount)));
    return;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await signInWithPopup(auth, provider);
}
