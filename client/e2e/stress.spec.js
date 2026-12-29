import { test, expect } from "@playwright/test";
import {
  addSession,
  createUser,
  findArticleById,
  findArticleByTitle,
  findArticlesByTitle,
  findIssueById,
  findIssuesByDescription,
  getNextIssueVolume,
  insertArticle,
  insertIssue,
  uniqueSuffix,
} from "./helpers/db.js";
import {
  API_BASE,
  FRONTEND_BASE,
  expectAlert,
  modalByTitle,
  monitorPage,
  openDashboardSidebar,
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

async function getPublicTarget(request) {
  const issuesResponse = await request.get(`${API_BASE}/articles/issues`);
  const issuesBody = await issuesResponse.json();
  for (const issue of issuesBody?.data?.issues || []) {
    const detailResponse = await request.get(
      `${API_BASE}/articles/issues/${issue.volume}/${issue.number}`,
    );
    if (!detailResponse.ok()) continue;
    const detailBody = await detailResponse.json();
    if ((detailBody?.data?.articles || []).length > 0) {
      return { issue: detailBody.data, article: detailBody.data.articles[0] };
    }
  }
  throw new Error("No issue with published articles found");
}

test.describe("Concurrency & edge-case stress", () => {
  test("rapidly opens/closes modals and switches dashboard tabs without React crashes", async ({ browser }, testInfo) => {
    const admin = await createUser({ role: "admin" });
    const { context, page, monitor } = await newRolePage(
      browser,
      admin,
      testInfo,
    );

    try {
      await page.goto("/dashboard/issues", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        page.getByRole("heading", { name: "Journal Issues", exact: true }),
      ).toBeVisible();

      for (let index = 0; index < 10; index += 1) {
        await page
          .getByRole("button", { name: "Create New Issue", exact: true })
          .click();
        const modal = modalByTitle(page, "Create New Issue");
        await expect(modal).toBeVisible();
        await modal.getByRole("button", { name: "Cancel", exact: true }).click();
        await expect(modalByTitle(page, "Create New Issue")).toHaveCount(0);
      }

      const tabs = [
        "All Articles",
        "Users",
        "Role Requests",
        "Settings",
        "Call for Paper",
        "Issues",
        "Accepted Articles",
        "All Articles",
        "Issues",
      ];

      for (const tab of tabs) {
        await openDashboardSidebar(page);
        await page
          .locator("aside")
          .getByRole("link", { name: tab, exact: true })
          .click();
      }

      await expect
        .poll(() => new URL(page.url()).pathname)
        .toBe("/dashboard/issues");
      await expect(
        page.getByRole("heading", { name: "Journal Issues", exact: true }),
      ).toBeVisible();
      await expect(page.locator("vite-error-overlay")).toHaveCount(0);
      monitor.expectClean();
    } finally {
      await context.close();
    }
  });

  test("multiple browser contexts concurrently read public pages with clean 200 responses", async ({ browser, request }, testInfo) => {
    const { issue, article } = await getPublicTarget(request);
    const routes = [
      "/",
      "/archives",
      "/current-issue",
      `/archives/${issue.volume}/${issue.number}/${article._id}`,
    ];

    const contexts = await Promise.all(
      Array.from({ length: 4 }, () =>
        browser.newContext({
          baseURL: FRONTEND_BASE,
          viewport: testInfo.project.use.viewport,
        }),
      ),
    );
    const badResponses = [];
    const monitors = [];

    try {
      await Promise.all(
        contexts.map(async (context, contextIndex) => {
          const page = await context.newPage();
          const monitor = monitorPage(page);
          monitors.push(monitor);
          page.on("response", (response) => {
            const url = response.url();
            const status = response.status();
            if (url.startsWith(API_BASE) && !url.includes("/auth/")) {
              if (status < 200 || status >= 400) {
                badResponses.push({
                  context: contextIndex,
                  url,
                  status,
                });
              }
            }
            if (
              response.request().resourceType() === "document" &&
              (status < 200 || status >= 400)
            ) {
              badResponses.push({
                context: contextIndex,
                url,
                status,
              });
            }
          });

          for (const route of routes) {
            await page.goto(route, { waitUntil: "domcontentloaded" });
            if (route === "/") {
              await expect(
                page.getByRole("heading", {
                  name: "Latest Published Articles",
                  exact: true,
                }),
              ).toBeVisible();
            } else if (route === "/archives") {
              await expect(
                page.getByRole("heading", { name: "Archives", exact: true }),
              ).toBeVisible();
            } else if (route === "/current-issue") {
              await expect(
                page.getByRole("heading", {
                  name: "Current Issue",
                  exact: true,
                }),
              ).toBeVisible();
            } else {
              await expect(
                page.getByRole("heading", {
                  name: article.title,
                  exact: true,
                }),
              ).toBeVisible();
            }
          }
        }),
      );

      expect(badResponses).toEqual([]);
      for (const monitor of monitors) monitor.expectClean();
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });

  test("double-clicking article submit does not create duplicate records or surface 500s", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const author = await createUser({
      role: "author",
      name: `E2E Double Author ${suffix}`,
    });
    const { context, page, monitor } = await newRolePage(
      browser,
      author,
      testInfo,
    );
    const title = `[E2E] Double Submit ${suffix}`;
    const searchResponses = [];
    const responseListener = (response) => {
      if (
        response.url().endsWith("/api/v1/articles/submit") &&
        response.request().method() === "POST"
      ) {
        searchResponses.push(response.status());
      }
    };
    page.on("response", responseListener);

    try {
      await page.goto("/dashboard/articles", {
        waitUntil: "domcontentloaded",
      });
      await page.getByRole("button", { name: "Add Article" }).click();
      const modal = modalByTitle(page, "Submit New Article");
      await modal.locator('input[name="title"]').fill(title);
      await modal
        .locator('textarea[name="abstract"]')
        .fill(
          `E2E double-submit abstract ${suffix} with enough detail to satisfy the minimum abstract validation rule.`,
        );
      await modal
        .locator('input[name="keywords"]')
        .fill("E2E Testing, Concurrency, Double Submit");
      await modal.getByPlaceholder("Full Name *").fill(author.name);
      await modal.getByPlaceholder("Email").fill(author.email);
      await modal.getByPlaceholder("Affiliation").fill("E2E Test University");
      await modal
        .getByRole("radio", { name: /Set as Corresponding Author/i })
        .check();
      await modal
        .locator('input[type="file"]')
        .setInputFiles(uploadPayload(`e2e-double-${suffix}.pdf`));
      await modal
        .getByRole("button", { name: "Submit Article", exact: true })
        .dblclick();
      await expectAlert(
        page,
        "Success!",
        "Article submitted successfully",
      );

      const created = await findArticleByTitle(title);
      expect(created).not.toBeNull();
      expect(searchResponses.some((status) => status >= 500)).toBe(false);
      const matches = await findArticlesByTitle(title);
      expect(matches).toHaveLength(1);
      expect(monitor.pageErrors).toEqual([]);
    } finally {
      page.off("response", responseListener);
      await context.close();
    }
  });

  test("double-clicking create issue does not create duplicate issues or surface 500s", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const admin = await createUser({ role: "admin" });
    const { context, page, monitor } = await newRolePage(
      browser,
      admin,
      testInfo,
    );
    const volume = await getNextIssueVolume();
    const number = 1;
    const year = new Date().getFullYear();
    const description = `[E2E] Double Issue ${suffix}`;
    const responses = [];
    const listener = (response) => {
      if (
        response.url().endsWith("/api/v1/admin/create-issue") &&
        response.request().method() === "POST"
      ) {
        responses.push(response.status());
      }
    };
    page.on("response", listener);

    try {
      await page.goto("/dashboard/issues", {
        waitUntil: "domcontentloaded",
      });
      await page
        .getByRole("button", { name: "Create New Issue", exact: true })
        .click();
      const modal = modalByTitle(page, "Create New Issue");
      await modal.locator('input[name="volume"]').fill(String(volume));
      await modal.locator('input[name="number"]').fill(String(number));
      await modal.locator('input[name="year"]').fill(String(year));
      await modal
        .locator('input[name="title"]')
        .fill(`[E2E] Double Issue ${suffix}`);
      await modal.locator('textarea[name="description"]').fill(description);
      await modal
        .getByRole("button", { name: "Create Issue", exact: true })
        .dblclick();
      await expectAlert(page, "Success", /Issue created successfully/i);

      const issues = await findIssuesByDescription(description);
      expect(issues).toHaveLength(1);
      expect(responses.some((status) => status >= 500)).toBe(false);
      expect(monitor.pageErrors).toEqual([]);
    } finally {
      page.off("response", listener);
      await context.close();
    }
  });

  test("double-clicking publish does not duplicate issue links or surface 500s", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const author = await createUser({
      role: "author",
      name: `E2E Publish Author ${suffix}`,
    });
    const admin = await createUser({
      role: "admin",
      name: `E2E Publish Admin ${suffix}`,
    });
    const issue = await insertIssue({
      volume: await getNextIssueVolume(),
      number: 1,
      year: new Date().getFullYear(),
      description: `[E2E] Double Publish Issue ${suffix}`,
    });
    const article = await insertArticle({
      owner: author,
      title: `[E2E] Double Publish Article ${suffix}`,
      status: "accepted",
      acceptedBy: admin._id,
      acceptedAt: new Date(),
      proofCopyFile:
        "uploads/article/demo-rethinking-undergraduate-research-education-in-the-age-.pdf",
    });
    const { context, page, monitor } = await newRolePage(
      browser,
      admin,
      testInfo,
    );
    const responses = [];
    const listener = (response) => {
      if (
        response.url().endsWith(`/api/v1/admin/${article._id}/publish`) &&
        response.request().method() === "PUT"
      ) {
        responses.push(response.status());
      }
    };
    page.on("response", listener);

    try {
      await page.goto(`/dashboard/accepted-articles/${article._id}`, {
        waitUntil: "domcontentloaded",
      });
      await expect(
        page.getByRole("heading", {
          name: article.title,
          exact: true,
        }),
      ).toBeVisible();
      await page
        .getByRole("button", { name: "Publish Article", exact: true })
        .click();
      const modal = modalByTitle(page, "Publish Article to Issue");
      await expect(modal.locator("select")).toBeVisible();
      await modal.locator("select").selectOption({
        label: `Volume ${issue.volume}, Issue ${issue.number} (${issue.year})`,
      });
      await modal
        .getByRole("button", { name: "Publish Article", exact: true })
        .dblclick();
      await expectAlert(
        page,
        "Published!",
        /Article has been published successfully/i,
      );

      const published = await findArticleById(article._id);
      expect(published.status).toBe("published");
      expect(published.issue.toString()).toBe(issue._id.toString());
      const updatedIssue = await findIssueById(issue._id);
      expect(
        updatedIssue.articles.filter(
          (id) => id.toString() === article._id.toString(),
        ),
      ).toHaveLength(1);
      expect(responses.some((status) => status >= 500)).toBe(false);
      expect(monitor.pageErrors).toEqual([]);
    } finally {
      page.off("response", listener);
      await context.close();
    }
  });
});
