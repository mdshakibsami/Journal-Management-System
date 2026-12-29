import { test, expect } from "@playwright/test";
import {
  API_BASE,
  expectNoHorizontalOverflow,
  monitorPage,
  waitForImages,
} from "./helpers/ui.js";
import {
  createUser,
  getDb,
  insertArticle,
  insertIssue,
  insertReview,
  uniqueSuffix,
} from "./helpers/db.js";

async function getIssueWithArticles(request) {
  const issuesResponse = await request.get(`${API_BASE}/articles/issues`);
  expect(issuesResponse.ok()).toBeTruthy();
  const issuesBody = await issuesResponse.json();
  const issues = issuesBody?.data?.issues || [];

  for (const issue of issues) {
    const issueResponse = await request.get(
      `${API_BASE}/articles/issues/${issue.volume}/${issue.number}`,
    );
    if (!issueResponse.ok()) continue;
    const issueBody = await issueResponse.json();
    const articles = issueBody?.data?.articles || [];
    if (articles.length > 0) {
      return { issue: issueBody.data, article: articles[0] };
    }
  }
  throw new Error("No published issue with articles found for public tests");
}

test.describe("Public site & visual integrity", () => {
  test("all public routes render cleanly without errors, broken images, or overflow", async ({
    page,
    request,
  }) => {
    const monitor = monitorPage(page);
    const { issue, article } = await getIssueWithArticles(request);
    const issuePath = `/archives/${issue.volume}/${issue.number}`;
    const articlePath = `${issuePath}/${article._id}`;

    const routes = [
      { path: "/", heading: "Latest Published Articles" },
      { path: "/about-journal", heading: "About Journal" },
      { path: "/contact", heading: "Contact Us" },
      { path: "/current-issue", heading: "Current Issue" },
      { path: "/archives", heading: "Archives" },
      { path: issuePath, heading: `Volume ${issue.volume}, Issue ${issue.number}` },
      { path: articlePath, heading: article.title },
      { path: "/call-for-paper", heading: "Call for Papers" },
      {
        path: `/not-a-real-route-${uniqueSuffix()}`,
        heading: "Page Not Found",
      },
    ];

    for (const route of routes) {
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      await expect(
        page.getByRole("heading", { name: route.heading, exact: true }).first(),
      ).toBeVisible();
      await waitForImages(page);
      await expectNoHorizontalOverflow(page, `${route.path}`);
    }

    await expect(page.getByText("404", { exact: true }).first()).toBeVisible();
    monitor.expectClean();
  });

  test("published article detail never renders reviewer names, emails, or private review comments", async ({
    page,
    request,
  }) => {
    const monitor = monitorPage(page);
    const suffix = uniqueSuffix();
    const author = await createUser({
      role: "author",
      name: `E2E Public Author ${suffix}`,
    });
    const reviewer = await createUser({
      role: "reviewer",
      name: `E2E Confidential Reviewer ${suffix}`,
      email: `e2e.confidential.reviewer.${suffix}@e2e.test`,
    });
    const issue = await insertIssue({
      volume: 500 + Math.floor(Math.random() * 80),
      number: 1 + Math.floor(Math.random() * 30),
      year: new Date().getFullYear(),
      description: `[E2E] Privacy guard issue ${suffix}`,
    });
    const privateComment = `PRIVATE-REVIEW-COMMENT-${suffix}`;
    const publicComment = `PUBLIC-REVIEW-COMMENT-${suffix}`;
    const title = `[E2E] Public Privacy Guard ${suffix}`;
    const article = await insertArticle({
      owner: author,
      title,
      status: "published",
      issue: issue._id,
      publishedDate: new Date(),
      assignedReviewers: [
        {
          userId: reviewer._id,
          assignedBy: author._id,
          status: "completed",
          invitationResponse: "accepted",
          reviewDeadline: new Date(Date.now() + 86400000),
          assignedAt: new Date(),
        },
      ],
      reviews: [],
      history: [
        {
          action: "review_submitted",
          comment: `Review submitted by ${reviewer.name}`,
          date: new Date(),
        },
        {
          action: "article_published",
          comment: `Published in Volume ${issue.volume}, Issue ${issue.number} (${issue.year})`,
          date: new Date(),
        },
      ],
    });
    const review = await insertReview({
      articleId: article._id,
      reviewerId: reviewer._id,
      commentsToEditor: privateComment,
      commentsToAuthor: publicComment,
      recommendation: "reject",
    });
    await (await getDb())
      .collection("articles")
      .updateOne({ _id: article._id }, { $push: { reviews: review._id } });

    const apiResponse = await request.get(
      `${API_BASE}/articles/issues/${issue.volume}/${issue.number}/${article._id}`,
    );
    expect(apiResponse.ok()).toBeTruthy();
    const apiBody = await apiResponse.text();
    expect(apiBody).not.toContain(privateComment);

    const detailPath = `/archives/${issue.volume}/${issue.number}/${article._id}`;
    await page.goto(detailPath, { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: title, exact: true }).first(),
    ).toBeVisible();
    await waitForImages(page);
    await expectNoHorizontalOverflow(page, detailPath);

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).toContain(author.name);
    expect(bodyText).not.toContain(reviewer.name);
    expect(bodyText).not.toContain(reviewer.email);
    expect(bodyText).not.toContain(privateComment);
    expect(bodyText).not.toContain(publicComment);
    monitor.expectClean();
  });
});
