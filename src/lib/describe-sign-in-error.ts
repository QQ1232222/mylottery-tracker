/** 將 Firebase 登入錯誤轉為中文提示；使用者自行關閉視窗時回傳 null。 */
export function describeSignInError(error: unknown): string | null {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/popup-blocked":
      return "瀏覽器擋下了登入視窗，請允許彈出式視窗後再試一次。";
    case "auth/network-request-failed":
      return "連不上網路，請檢查連線後再試一次。";
    case "auth/unauthorized-domain":
      return "這個網址還沒加入 Firebase 的授權網域。";
    case "auth/operation-not-allowed":
    case "auth/configuration-not-found":
      return "Firebase 尚未啟用 Google 登入。";
    case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
    case "auth/invalid-api-key":
      return "Firebase 設定值不正確，請檢查 .env.local。";
    default:
      return `登入失敗，請再試一次。${code ? `（${code}）` : ""}`;
  }
}
