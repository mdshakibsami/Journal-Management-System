import { test, expect } from "@playwright/test";
import {
  completeRecaptcha,
  installRecaptchaStub,
} from "./helpers/recaptcha.js";
import {
  addSession,
  createUser,
  findUserByEmail,
  insertArticle,
  uniqueSuffix,
} from "./helpers/db.js";
import { expectAlert, monitorPage } from "./helpers/ui.js";

const PASSWORD = "DemoPass1";

async function gotoLogin(page) {
  await page.goto("/auth/login", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Sign in to your account" }),
  ).toBeVisible();
}

async function submitLogin(page, identifier, password, { captcha = true } = {}) {
  await page.locator("#login-identifier").fill(identifier);
  await page.locator("#login-password").fill(password);
  if (captcha) await completeRecaptcha(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

test.describe("Auth, session & security", () => {
  test("registration validation covers weak password, missing captcha, and duplicate email/username", async ({
    page,
  }) => {
    await installRecaptchaStub(page.context());
    const monitor = monitorPage(page, {
      allowConsolePatterns: [/status of 409/i, /Registration failed/i],
    });
    const existing = await createUser({ role: "author" });

    await page.goto("/auth/register", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: "Create your account" }),
    ).toBeVisible();

    const weakEmail = `e2e.weak.${uniqueSuffix()}@e2e.test`;
    await page.locator("#register-name").fill("E2E Weak Password");
    await page.locator("#register-username").fill(`e2e_weak_${uniqueSuffix()}`);
    await page.locator("#register-email").fill(weakEmail);
    await page.locator("#register-password").fill("weakpass");
    await page.locator("#register-confirm").fill("weakpass");
    await completeRecaptcha(page);
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await expectAlert(page, "Weak password", /at least 8 characters/i);
    expect(await findUserByEmail(weakEmail)).toBeNull();

    const noCaptchaEmail = `e2e.nocaptcha.${uniqueSuffix()}@e2e.test`;
    await page.locator("#register-name").fill("E2E No Captcha");
    await page
      .locator("#register-username")
      .fill(`e2e_nocaptcha_${uniqueSuffix()}`);
    await page.locator("#register-email").fill(noCaptchaEmail);
    await page.locator("#register-password").fill("StrongPass1");
    await page.locator("#register-confirm").fill("StrongPass1");
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await expectAlert(page, "Captcha required", /Please verify captcha/i);
    expect(await findUserByEmail(noCaptchaEmail)).toBeNull();

    const duplicateEmail = `e2e.dupe.email.${uniqueSuffix()}@e2e.test`;
    await page.locator("#register-name").fill("E2E Duplicate Email");
    await page
      .locator("#register-username")
      .fill(`e2e_dupe_email_${uniqueSuffix()}`);
    await page.locator("#register-email").fill(existing.email);
    await page.locator("#register-password").fill("StrongPass1");
    await page.locator("#register-confirm").fill("StrongPass1");
    await completeRecaptcha(page);
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await expectAlert(
      page,
      "Registration failed",
      /already exists/i,
    );

    await page.locator("#register-name").fill("E2E Duplicate Username");
    await page.locator("#register-username").fill(existing.username);
    await page.locator("#register-email").fill(duplicateEmail);
    await page.locator("#register-password").fill("StrongPass1");
    await page.locator("#register-confirm").fill("StrongPass1");
    await completeRecaptcha(page);
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await expectAlert(page, "Registration failed", /already exists/i);

    expect(monitor.pageErrors).toEqual([]);
  });

  test("login fails for wrong password, banned user, and inactive user", async ({
    page,
  }) => {
    await installRecaptchaStub(page.context());
    const monitor = monitorPage(page, {
      allowConsolePatterns: [/Login error/i, /status of (401|403)/i],
    });

    const activeUser = await createUser({ role: "author" });
    const bannedUser = await createUser({ role: "author", isBanned: true });
    const inactiveUser = await createUser({ role: "author", isActive: false });

    await gotoLogin(page);

    await submitLogin(page, activeUser.email, "WrongPass1");
    await expectAlert(page, "Login failed", /Invalid credentials/i);

    await submitLogin(page, bannedUser.email, PASSWORD);
    await expectAlert(
      page,
      "Login failed",
      /deactivated or banned/i,
    );

    await submitLogin(page, inactiveUser.email, PASSWORD);
    await expectAlert(
      page,
      "Login failed",
      /deactivated or banned/i,
    );

    const cookies = await page.context().cookies();
    expect(cookies.find((cookie) => cookie.name === "accessToken")).toBeUndefined();
    expect(cookies.find((cookie) => cookie.name === "refreshToken")).toBeUndefined();
    expect(monitor.pageErrors).toEqual([]);
  });

  test("successful login sets HttpOnly cookies and reaches the dashboard", async ({
    page,
  }) => {
    await installRecaptchaStub(page.context());
    const monitor = monitorPage(page);
    const user = await createUser({ role: "author" });
    await gotoLogin(page);

    await submitLogin(page, user.email, PASSWORD);
    await expect
      .poll(() => new URL(page.url()).pathname)
      .toBe("/");

    const cookies = await page.context().cookies();
    const access = cookies.find((cookie) => cookie.name === "accessToken");
    const refresh = cookies.find((cookie) => cookie.name === "refreshToken");
    expect(access?.value).toBeTruthy();
    expect(access?.httpOnly).toBe(true);
    expect(refresh?.value).toBeTruthy();
    expect(refresh?.httpOnly).toBe(true);

    const documentCookie = await page.evaluate(() => document.cookie);
    expect(documentCookie).not.toContain("accessToken");
    expect(documentCookie).not.toContain("refreshToken");

    await page.goto("/dashboard/articles", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "My Articles", exact: true }),
    ).toBeVisible();
    monitor.expectClean();
  });

  test("automatic token refresh recovers from a corrupt accessToken cookie", async ({
    page,
  }) => {
    const monitor = monitorPage(page);
    const author = await createUser({ role: "author" });
    const title = `[E2E] Refresh Article ${uniqueSuffix()}`;
    await insertArticle({ owner: author, title, status: "submitted" });
    await addSession(page.context(), author, { corruptAccess: true });

    const refreshResponse = page.waitForResponse(
      (response) =>
        response.url().includes("/auth/refresh-token") &&
        response.request().method() === "POST",
    );

    await page.goto("/dashboard/articles", {
      waitUntil: "domcontentloaded",
    });
    const refresh = await refreshResponse;
    expect(refresh.status()).toBe(200);

    await expect(
      page.getByRole("heading", { name: "My Articles", exact: true }),
    ).toBeVisible();
    await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard\/articles$/);

    const cookies = await page.context().cookies();
    const access = cookies.find((cookie) => cookie.name === "accessToken");
    expect(access?.value).toBeTruthy();
    expect(access?.value).not.toBe("e2e-invalid-access-token");
    monitor.expectClean();
  });

  test("forgot-password UI renders captcha and validates required fields", async ({
    page,
  }) => {
    await installRecaptchaStub(page.context());
    const monitor = monitorPage(page);

    await page.goto("/auth/forget-password", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Forgot your password?" }),
    ).toBeVisible();
    await expect(page.getByTestId("recaptcha-stub")).toBeVisible();
    const emailInput = page.locator("#forgot-email");
    await expect(emailInput).toHaveAttribute("required", "");
    expect(
      await emailInput.evaluate((input) => input.checkValidity()),
    ).toBe(false);

    await emailInput.fill("e2e.forgot@e2e.test");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(
      page.getByText("Please complete the reCAPTCHA verification."),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/forget-password$/);
    monitor.expectClean();
  });

  test("logout clears session and protected routes redirect to login", async ({
    page,
  }) => {
    const monitor = monitorPage(page);
    const author = await createUser({ role: "author" });
    await addSession(page.context(), author);

    await page.goto("/dashboard/articles", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "My Articles", exact: true }),
    ).toBeVisible();

    const toggle = page.getByRole("button", {
      name: "Toggle dashboard navigation",
    });
    if (await toggle.isVisible().catch(() => false)) {
      await toggle.click();
    }
    await page
      .locator("aside")
      .getByRole("button", { name: "Logout", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Logout?", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Yes, logout", exact: true }).click();
    await expect(page).toHaveURL(/\/auth\/login$/);

    const cookies = await page.context().cookies();
    expect(
      cookies.find(
        (cookie) =>
          cookie.name === "accessToken" && Boolean(cookie.value),
      ),
    ).toBeUndefined();
    expect(
      cookies.find(
        (cookie) =>
          cookie.name === "refreshToken" && Boolean(cookie.value),
      ),
    ).toBeUndefined();

    await page.goto("/dashboard/articles", {
      waitUntil: "domcontentloaded",
    });
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(
      page.getByRole("heading", { name: "Sign in to your account" }),
    ).toBeVisible();
    monitor.expectClean();
  });
});
