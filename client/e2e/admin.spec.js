import fs from "fs";
import { test, expect } from "@playwright/test";
import {
  addSession,
  createUser,
  findArticleById,
  findUserById,
  getSettingsDoc,
  insertArticle,
  restoreSettingsDoc,
  uniqueSuffix,
  uploadAbsolutePath,
} from "./helpers/db.js";
import {
  FRONTEND_BASE,
  expectAlert,
  expectModalBounds,
  modalByTitle,
  modalCard,
  monitorPage,
  uploadPayload,
} from "./helpers/ui.js";

async function newRolePage(browser, user, testInfo) {
  const context = await browser.newContext({
    baseURL: FRONTEND_BASE,
    viewport: testInfo.project.use.viewport,
  });
  await addSession(context, user);
  const page = await context.newPage();
  const monitor = monitorPage(page, {
    allowConsolePatterns: [/status of (400|409)/i],
  });
  return { context, page, monitor };
}

async function requestRoleThroughUi(page, { roleButton, dialogTitle, placeholder, reason }) {
  await page.goto("/dashboard/profile", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Request Role Change" })).toBeVisible();
  await page.getByRole("button", { name: "Request Role Change" }).click();
  const roleModal = modalByTitle(page, "Request Role Change");
  await roleModal.getByRole("button", { name: roleButton, exact: true }).click();
  const confirm = modalByTitle(page, dialogTitle);
  await expect(confirm).toBeVisible();
  await confirm.getByPlaceholder(placeholder).fill(reason);
  await confirm.getByRole("button", { name: "Confirm", exact: true }).click();
  await expectAlert(page, "Role Request Submitted", /submitted successfully/i);
}

test.describe("Admin, settings & rejection flow", () => {
  test("rejects a submitted article through the UI modal and PUT admin reject endpoint", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const author = await createUser({ role: "author", name: `E2E Author ${suffix}` });
    const admin = await createUser({ role: "admin", name: `E2E Admin ${suffix}` });
    const title = `[E2E] Reject Me ${suffix}`;
    const article = await insertArticle({
      owner: author,
      title,
      status: "submitted",
    });
    const { context, page, monitor } = await newRolePage(browser, admin, testInfo);

    try {
      await page.goto("/dashboard/all-articles", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        page.getByRole("heading", { name: "All Articles", exact: true }),
      ).toBeVisible();
      await page
        .getByPlaceholder("Search articles by title, author, or status...")
        .fill(title);
      const row = page.locator("tbody tr").filter({ hasText: title }).first();
      await expect(row).toBeVisible();
      await row.getByTitle("View details").click();
      await expect(
        page.getByRole("heading", { name: "Article Details", exact: true }),
      ).toBeVisible();
      await expect(page.getByText("Submitted", { exact: true })).toBeVisible();

      const message = `E2E rejection reason ${suffix}`;
      await page.getByRole("button", { name: "Reject", exact: true }).click();
      const rejectModal = modalByTitle(page, "Reject Article");
      await expect(rejectModal).toBeVisible();
      await rejectModal
        .getByPlaceholder(/Explain the reason for rejection/i)
        .fill(message);

      const responsePromise = page.waitForResponse(
        (response) =>
          response.url().endsWith(`/api/v1/admin/${article._id}/reject`) &&
          response.request().method() === "PUT",
      );
      await rejectModal
        .getByRole("button", { name: "Reject Article", exact: true })
        .click();
      const response = await responsePromise;
      expect(response.status()).toBe(200);
      await expectAlert(
        page,
        "Article Rejected",
        /rejected and the author has been notified/i,
      );

      await expect(page.getByText("Rejected", { exact: true }).first()).toBeVisible();
      const rejected = await findArticleById(article._id);
      expect(rejected.status).toBe("rejected");
      expect(rejected.history.some((entry) => entry.comment === message)).toBeTruthy();
      expect(monitor.pageErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test("author submits role requests and admin approves one and rejects the other", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const requesterA = await createUser({
      role: "author",
      name: `E2E Approve Request ${suffix}`,
    });
    const requesterB = await createUser({
      role: "author",
      name: `E2E Reject Request ${suffix}`,
    });
    const admin = await createUser({
      role: "admin",
      name: `E2E Role Admin ${suffix}`,
    });

    const a = await newRolePage(browser, requesterA, testInfo);
    const b = await newRolePage(browser, requesterB, testInfo);
    const adminSession = await newRolePage(browser, admin, testInfo);

    try {
      await requestRoleThroughUi(a.page, {
        roleButton: "Request Reviewer Role",
        dialogTitle: "Request Reviewer Role",
        placeholder: /Tell us why you want to be a reviewer/i,
        reason: `E2E reviewer request reason ${suffix}`,
      });
      await requestRoleThroughUi(b.page, {
        roleButton: "Request Editor Role",
        dialogTitle: "Request Editor Role",
        placeholder: /Tell us why you want to be a.*editor/i,
        reason: `E2E editor request reason ${suffix}`,
      });

      const requesterAAfter = await findUserById(requesterA._id);
      expect(requesterAAfter.roleRequest.requestedRole).toBe("reviewer");
      expect(requesterAAfter.roleRequest.status).toBe("pending");
      const requesterBAfter = await findUserById(requesterB._id);
      expect(requesterBAfter.roleRequest.requestedRole).toBe("editor");
      expect(requesterBAfter.roleRequest.status).toBe("pending");

      await adminSession.page.goto("/dashboard/role-requests", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        adminSession.page.getByRole("heading", {
          name: "Role Requests",
          exact: true,
        }),
      ).toBeVisible();

      const cardA = adminSession.page
        .locator("div.bg-white.border")
        .filter({ hasText: requesterA.email })
        .first();
      await expect(cardA).toBeVisible();
      await cardA.getByRole("button", { name: "Approve", exact: true }).click();
      const approveModal = modalByTitle(
        adminSession.page,
        "Approve Role Request?",
      );
      await approveModal
        .getByRole("button", { name: "Approve", exact: true })
        .click();
      await expectAlert(
        adminSession.page,
        "Success",
        /Role request approved successfully/i,
      );
      await expect(cardA).toHaveCount(0);

      const approvedUser = await findUserById(requesterA._id);
      expect(approvedUser.role).toBe("reviewer");
      expect(approvedUser.roleRequest.status).toBe("approved");
      expect(approvedUser.roleRequest.reviewedBy.toString()).toBe(
        admin._id.toString(),
      );
      expect(approvedUser.roleRequest.reviewedAt).toBeTruthy();

      const cardB = adminSession.page
        .locator("div.bg-white.border")
        .filter({ hasText: requesterB.email })
        .first();
      await expect(cardB).toBeVisible();
      await cardB.getByRole("button", { name: "Reject", exact: true }).click();
      const rejectModal = modalByTitle(
        adminSession.page,
        "Reject Role Request?",
      );
      const rejectionReason = `E2E rejection reason ${suffix}`;
      await rejectModal
        .getByPlaceholder("Reason for rejection...")
        .fill(rejectionReason);
      await rejectModal
        .getByRole("button", { name: "Reject", exact: true })
        .click();
      await expectAlert(
        adminSession.page,
        "Success",
        /Role request rejected successfully/i,
      );
      await expect(cardB).toHaveCount(0);

      const rejectedUser = await findUserById(requesterB._id);
      expect(rejectedUser.role).toBe("author");
      expect(rejectedUser.roleRequest.status).toBe("rejected");
      expect(rejectedUser.roleRequest.rejectionReason).toBe(rejectionReason);
      expect(a.monitor.pageErrors).toEqual([]);
      expect(b.monitor.pageErrors).toEqual([]);
      expect(adminSession.monitor.pageErrors).toEqual([]);
    } finally {
      await a.context.close();
      await b.context.close();
      await adminSession.context.close();
    }
  });

  test("updates AI/plagiarism thresholds and contact info and reflects them publicly", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const admin = await createUser({ role: "admin" });
    const originalSettings = await getSettingsDoc();
    const { context, page, monitor } = await newRolePage(browser, admin, testInfo);
    const publicContext = await browser.newContext({
      baseURL: FRONTEND_BASE,
      viewport: testInfo.project.use.viewport,
    });
    const publicPage = await publicContext.newPage();
    const publicMonitor = monitorPage(publicPage);
    const email = `e2e.settings.${suffix}@e2e.test`;
    const phone = "+880 17 1234 5678";

    try {
      await page.goto("/dashboard/settings", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        page.getByRole("heading", { name: "Settings", exact: true }),
      ).toBeVisible();
      await page.locator('input[name="aiScore"]').fill("37");
      await page.locator('input[name="plagiarismScore"]').fill("23");
      await page.locator('input[name="contractInfo.email"]').fill(email);
      await page.locator('input[name="contractInfo.phone"]').fill(phone);
      await page
        .getByRole("button", { name: "Save Settings", exact: true })
        .click();
      await expectAlert(page, "Success", "Settings updated successfully!");

      const updated = await getSettingsDoc();
      expect(updated.aiScore).toBe(37);
      expect(updated.plagiarismScore).toBe(23);
      expect(updated.contractInfo.email).toBe(email);
      expect(updated.contractInfo.phone).toBe(phone);

      await publicPage.goto("/about-journal", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        publicPage.getByRole("heading", { name: "About Journal", exact: true }),
      ).toBeVisible();
      await expect(publicPage.getByText("37%", { exact: true })).toBeVisible();
      await expect(publicPage.getByText("23%", { exact: true })).toBeVisible();

      await publicPage.goto("/contact", { waitUntil: "domcontentloaded" });
      await expect(
        publicPage.getByRole("heading", { name: "Contact Us", exact: true }),
      ).toBeVisible();
      await expect(publicPage.getByText(email, { exact: true }).first()).toBeVisible();
      await expect(publicPage.getByText(phone, { exact: true }).first()).toBeVisible();
      expect(monitor.pageErrors).toEqual([]);
      expect(publicMonitor.pageErrors).toEqual([]);
    } finally {
      await restoreSettingsDoc(originalSettings);
      await publicContext.close();
      await context.close();
    }
  });

  test("uploads a CFP PDF, exposes the latest preview publicly, and deletes it", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const admin = await createUser({ role: "admin" });
    const originalSettings = await getSettingsDoc();
    const fileName = `e2e-cfp-${suffix}.pdf`;
    const { context, page, monitor } = await newRolePage(browser, admin, testInfo);

    try {
      await page.goto("/dashboard/settings", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        page.getByRole("heading", { name: "Settings", exact: true }),
      ).toBeVisible();
      await page.locator("#pdf-upload").setInputFiles(uploadPayload(fileName));
      await expectAlert(
        page,
        "Success",
        "Call for Paper PDF uploaded successfully!",
      );

      const uploadedSettings = await getSettingsDoc();
      const uploadedItem = (uploadedSettings.callForPaperPdfs || []).find(
        (item) => item.originalName === fileName,
      );
      expect(uploadedItem).toBeTruthy();
      expect(fs.existsSync(uploadAbsolutePath(uploadedItem.path))).toBeTruthy();

      const exchangeContext = await browser.newContext({
        baseURL: FRONTEND_BASE,
        viewport: testInfo.project.use.viewport,
      });
      const exchangePage = await exchangeContext.newPage();
      const exchangeMonitor = monitorPage(exchangePage);
      try {
        await exchangePage.goto("/about-journal", {
          waitUntil: "domcontentloaded",
        });
        const iframe = exchangePage.locator(
          'iframe[title="Call for Papers PDF"]',
        );
        await expect(iframe).toBeVisible();
        await expect
          .poll(async () => (await iframe.getAttribute("src")) || "")
          .toMatch(/^blob:/);

        await exchangePage.goto("/", { waitUntil: "domcontentloaded" });
        await expect(
          exchangePage.getByRole("heading", {
            name: fileName.replace(/\.pdf$/i, ""),
            exact: true,
          }),
        ).toBeVisible();
        exchangeMonitor.expectClean();
      } finally {
        await exchangeContext.close();
      }

      await page.goto("/dashboard/call-for-paper", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        page.getByRole("heading", {
          name: "Call for Paper PDFs",
          exact: true,
        }),
      ).toBeVisible();
      const row = page
        .locator("div.divide-y > div")
        .filter({ hasText: fileName })
        .first();
      await expect(row).toBeVisible();
      await row.getByRole("button", { name: "Delete PDF" }).click();
      const deleteConfirm = modalByTitle(page, "Delete PDF?");
      await deleteConfirm
        .getByRole("button", { name: "Delete", exact: true })
        .click();
      await expectAlert(page, "Deleted", "PDF deleted successfully");

      const afterDelete = await getSettingsDoc();
      expect(
        (afterDelete.callForPaperPdfs || []).some(
          (item) => item.originalName === fileName,
        ),
      ).toBe(false);
      expect(fs.existsSync(uploadAbsolutePath(uploadedItem.path))).toBe(false);
      const originalLatest =
        originalSettings.callForPaperPdfs?.at(-1)?.path ||
        originalSettings.callForPaperPdf ||
        null;
      expect(afterDelete.callForPaperPdf).toBe(originalLatest);
      expect(monitor.pageErrors).toEqual([]);
    } finally {
      await restoreSettingsDoc(originalSettings);
      await context.close();
    }
  });

  test("modals stay within mobile viewport, remain scrollable, and expose footer buttons", async ({ browser }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile viewport coverage");
    const suffix = uniqueSuffix();
    const author = await createUser({ role: "author" });
    const admin = await createUser({ role: "admin" });
    const article = await insertArticle({
      owner: author,
      title: `[E2E] Portal Article ${suffix}`,
      status: "submitted",
    });
    const { context, page, monitor } = await newRolePage(browser, admin, testInfo);

    try {
      await page.goto("/dashboard/issues", { waitUntil: "domcontentloaded" });
      await page
        .getByRole("button", { name: "Create New Issue", exact: true })
        .click();
      const issueCard = await expectModalBounds(
        page,
        "Create New Issue",
        { footerButtons: ["Cancel", "Create Issue"] },
      );
      const scrollInfo = await issueCard
        .locator(".overflow-y-auto")
        .first()
        .evaluate((element) => ({
          clientHeight: element.clientHeight,
          scrollHeight: element.scrollHeight,
          overflowY: getComputedStyle(element).overflowY,
        }));
      expect(["auto", "scroll"]).toContain(scrollInfo.overflowY);
      expect(scrollInfo.scrollHeight).toBeGreaterThanOrEqual(
        scrollInfo.clientHeight,
      );
      if (scrollInfo.scrollHeight > scrollInfo.clientHeight) {
        await issueCard
          .locator(".overflow-y-auto")
          .first()
          .evaluate((element) => {
            element.scrollTop = element.scrollHeight;
          });
        await expect(issueCard.getByRole("button", { name: "Create Issue" })).toBeVisible();
      }
      await issueCard.getByRole("button", { name: "Cancel", exact: true }).click();

      await page.goto(
        `/dashboard/all-articles/${article._id}`,
        { waitUntil: "domcontentloaded" },
      );
      await expect(
        page.getByRole("heading", { name: "Article Details", exact: true }),
      ).toBeVisible();
      await page
        .getByRole("button", { name: "Assign Reviewers", exact: true })
        .click();
      await expectModalBounds(page, "Assign Reviewers", {
        footerButtons: ["Cancel", "Assign Reviewers"],
      });
      const assignCard = await modalCard(page, "Assign Reviewers");
      const listScrollable = await assignCard.evaluate((card) => {
        const candidates = [card, ...card.querySelectorAll("*")];
        return candidates.some((element) => {
          const style = getComputedStyle(element);
          return (
            /(auto|scroll)/.test(style.overflowY) &&
            element.scrollHeight >= element.clientHeight
          );
        });
      });
      expect(listScrollable).toBe(true);
      await assignCard
        .getByRole("button", { name: "Cancel", exact: true })
        .click();
      expect(monitor.pageErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });
});
