// 在本機模擬器建立虛構帳號並加入白名單，只供 npm run dev:emulator 使用。
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
if (!projectId?.startsWith("demo-")) throw new Error("只能在模擬專案執行");

const idToken = JSON.stringify({
  sub: "test-owner",
  email: "owner@example.com",
  email_verified: true,
  name: "測試帳號",
  picture: "http://localhost:3000/favicon.ico",
});
const signIn = await fetch(
  "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      postBody: `id_token=${encodeURIComponent(idToken)}&providerId=google.com`,
      requestUri: "http://localhost",
      returnSecureToken: true,
    }),
  },
);
const { localId } = await signIn.json();
if (!localId) throw new Error("無法建立模擬帳號");

const allow = await fetch(
  `http://127.0.0.1:8080/v1/projects/${projectId}/databases/(default)/documents/allowed_users/${localId}`,
  { method: "PATCH", headers: { Authorization: "Bearer owner", "Content-Type": "application/json" }, body: "{}" },
);
if (!allow.ok) throw new Error("無法寫入模擬白名單");
console.log("已建立模擬帳號 owner@example.com");
