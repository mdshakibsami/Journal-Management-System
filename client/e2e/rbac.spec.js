import { test, expect } from "@playwright/test";
import { addSession, createUser } from "./helpers/db.js";
import { monitorPage, openDashboardSidebar } from "./helpers/ui.js";

const protectedRoutes = [
  { path: "/dashboard/articles", roles: ["author", "reviewer", "editor", "admin"] },
  { path: "/dashboard/all-articles", roles: ["editor", "admin"] },
  { path: "/dashboard/accepted-articles", roles: ["admin"] },
  { path: "/dashboard/review-articles", roles: ["reviewer"] },
  { path: "/dashboard/users", roles: ["admin"] },
  { path: "/dashboard/role-requests", roles: ["admin"] },
  { path: "/dashboard/issues", roles: ["admin"] },
  { path: "/dashboard/settings", roles: ["admin"] },
  { path: "/dashboard/call-for-paper", roles: ["admin"] },
  { path: "/dashboard/profile", roles: ["author", "reviewer", "editor", "admin"] },
];

const expectedSidebarLinks = {
  author: ["My Articles", "Profile"],
  reviewer: ["My Articles", "Profile", "Assigned Reviews"],
  editor: ["My Articles", "Profile", "All Articles"],
  admin: [
    "My Articles",
    "Profile",
    "All Articles",
    "Accepted Articles",
    "Role Requests",
    "Users",
    "Issues",
    "Call for Paper",
    "Settings",
  ],
};

async function expectPathname(page, pathname) {
  await expect
    .poll(() => new URL(page.url()).pathname, {
      message: `Expected ${pathname}, current URL is ${page.url()}`,
    })
    .toBe(pathname);
}

test.describe("Role-based access control", () => {
  test("anonymous users are redirected to login for every dashboard route", async ({
    page,
  }) => {
    const monitor = monitorPage(page);
    for (const route of protectedRoutes) {
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      await expectPathname(page, "/auth/login");
      await expect(
        page.getByRole("heading", { name: "Sign in to your account" }),
      ).toBeVisible();
    }
    monitor.expectClean();
  });

  for (const role of ["author", "reviewer", "editor", "admin"]) {
    test(`${role} can only open permitted dashboard routes and sees role-appropriate navigation`, async ({
      page,
    }) => {
      const monitor = monitorPage(page);
      const user = await createUser({ role });
      await addSession(page.context(), user);

      for (const route of protectedRoutes) {
        await page.goto(route.path, { waitUntil: "domcontentloaded" });
        const expectedPath = route.roles.includes(role)
          ? route.path
          : "/dashboard/articles";
        await expectPathname(page, expectedPath);
      }

      await page.goto("/dashboard/articles", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        page.getByRole("heading", { name: "My Articles", exact: true }),
      ).toBeVisible();
      await openDashboardSidebar(page);

      const aside = page.locator("aside");
      for (const linkName of expectedSidebarLinks[role]) {
        await expect(
          aside.getByRole("link", { name: linkName, exact: true }),
        ).toBeVisible();
      }

      const allPossibleLinks = new Set(
        Object.values(expectedSidebarLinks).flat(),
      );
      for (const linkName of allPossibleLinks) {
        if (!expectedSidebarLinks[role].includes(linkName)) {
          await expect(
            aside.getByRole("link", { name: linkName, exact: true }),
          ).toHaveCount(0);
        }
      }

      if (role === "editor") {
        await expect(
          aside.getByRole("link", { name: "Accepted Articles", exact: true }),
        ).toHaveCount(0);

        await page.goto("/dashboard/accepted-articles", {
          waitUntil: "domcontentloaded",
        });
        await expectPathname(page, "/dashboard/articles");
        await expect(
          page.getByRole("heading", { name: "Accepted Articles", exact: true }),
        ).toHaveCount(0);
      }

      monitor.expectClean();
    });
  }
});
