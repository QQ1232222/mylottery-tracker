import { expect, it } from "vitest";
import { describeSignInError } from "./describe-sign-in-error";

it("自行關閉登入視窗不顯示錯誤", () => {
  expect(describeSignInError({ code: "auth/popup-closed-by-user" })).toBeNull();
});

it("已知與未知錯誤都有中文提示", () => {
  expect(describeSignInError({ code: "auth/popup-blocked" })).toContain("彈出式視窗");
  expect(describeSignInError({ code: "auth/other" })).toContain("auth/other");
  expect(describeSignInError(new Error("x"))).toBe("登入失敗，請再試一次。");
});
