import fs from "fs";
import { test, expect } from "@playwright/test";
import {
  addSession,
  createUser,
  findArticleById,
  findArticleByTitle,
  findIssueById,
  findIssuesByDescription,
  findReviews,
  getNextIssueVolume,
  uniqueSuffix,
  uploadAbsolutePath,
} from "./helpers/db.js";
import {
  FRONTEND_BASE,
  expectAlert,
  futureLocalDateTime,
  modalByTitle,
  monitorPage,
  uploadPayload,
} from "./helpers/ui.js";

async function pollArticle(articleId, predicate, message) {
  let result = null;
  await expect
    .poll(
      async () => {
        result = await findArticleById(articleId);
        return Boolean(result && predicate(result));
      },
      { message },
    )
    .toBe(true);
  return result;
}

async function newRolePage(browser, user, testInfo, sessionOptions = {}) {
  const context = await browser.newContext({
    baseURL: FRONTEND_BASE,
    viewport: testInfo.project.use.viewport,
  });
  await addSession(context, user, sessionOptions);
  const page = await context.newPage();
  const monitor = monitorPage(page, {
    allowConsolePatterns: [/status of 400/i],
  });
  return { context, page, monitor };
}

async function openAllArticleDetails(page, articleId) {
  await page.goto(`/dashboard/all-articles/${articleId}`, {
    waitUntil: "domcontentloaded",
  });
  await expect(
    page.getByRole("heading", { name: "Article Details", exact: true }),
  ).toBeVisible();
}

async function searchAndOpenArticle(page, title) {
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
  await expect(page).toHaveURL(/\/dashboard\/all-articles\/[a-f0-9]{24}$/);
}

async function assignReviewerThroughUi(page, { reviewer, volume }) {
  const modal = modalByTitle(page, "Assign Reviewers");
  await expect(modal).toBeVisible();
  await modal
    .getByPlaceholder("Search reviewers by name, username, or email")
    .fill(reviewer.username);
  await modal.getByRole("button", { name: "Search", exact: true }).click();
  const card = modal
    .locator("div.cursor-pointer")
    .filter({ hasText: reviewer.email })
    .first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(modal.getByText("1 reviewer(s) selected")).toBeVisible();

  const deadlines = modal.locator('input[type="datetime-local"]');
  await deadlines.nth(0).fill(futureLocalDateTime(2));
  await deadlines.nth(1).fill(futureLocalDateTime(6));
  await modal
    .getByRole("button", { name: "Assign Reviewers", exact: true })
    .click();
  await expectAlert(page, "Reviewers Assigned!", /1 reviewer\(s\) assigned/i);
  void volume;
}

async function acceptInvitationThroughUi(page) {
  await page
    .getByRole("button", { name: "Accept Invitation", exact: true })
    .click();
  const confirm = modalByTitle(page, "Accept Invitation?");
  await expect(confirm).toBeVisible();
  await confirm.getByRole("button", { name: "Yes, accept", exact: true }).click();
  await expectAlert(page, "Success", /Invitation accepted successfully/i);
  await expect(
    page.getByRole("button", { name: "Add Review", exact: true }),
  ).toBeVisible();
}

async function submitReviewThroughUi(page, { recommendation, authorComment, privateComment }) {
  await page.getByRole("button", { name: "Add Review", exact: true }).click();
  const modal = modalByTitle(page, "Submit Review");
  await expect(modal).toBeVisible();
  await modal.locator('select[name="recommendation"]').selectOption(recommendation);
  await modal.locator('textarea[name="commentsToEditor"]').fill(privateComment);
  await modal.locator('textarea[name="commentsToAuthor"]').fill(authorComment);
  await modal.getByRole("button", { name: "Submit Review", exact: true }).click();
  await expectAlert(page, "Success", /Review submitted successfully/i);
  await expect(page).toHaveURL(/\/dashboard\/review-articles$/);
}

test.describe("Full manuscript lifecycle", () => {
  test("author submission, two review rounds, revision, acceptance, proof, issue, publication", async ({ browser }, testInfo) => {
    const suffix = uniqueSuffix();
    const password = "DemoPass1";
    const author = await createUser({
      role: "author",
      name: `E2E Author ${suffix}`,
      password,
    });
    const reviewer = await createUser({
      role: "reviewer",
      name: `E2E Reviewer ${suffix}`,
      password,
    });
    const editor = await createUser({
      role: "editor",
      name: `E2E Editor ${suffix}`,
      password,
    });
    const admin = await createUser({
      role: "admin",
      name: `E2E Admin ${suffix}`,
      password,
    });

    const rolePages = [];
    const create = async (user) => {
      const result = await newRolePage(browser, user, testInfo);
      rolePages.push(result);
      return result;
    };

    const { page: authorPage } = await create(author);
    const { page: editorPage } = await create(editor);
    const { page: reviewerPage } = await create(reviewer);
    const { page: adminPage } = await create(admin);

    let publicContext;
    try {
      const initialTitle = `[E2E] Lifecycle Manuscript ${suffix}`;
      const revisedTitle = `[E2E] Lifecycle Revised Manuscript ${suffix}`;
      const abstractV1 = `This E2E manuscript abstract ${suffix} describes a complete editorial workflow test with enough characters to satisfy validation rules.`;
      const abstractV2 = `This revised E2E manuscript abstract ${suffix} reflects updated findings and clarifies the methodology with sufficient detail for validation.`;
      const keywords = "E2E Testing, Editorial Workflow, Manuscript Review";

      // 1. Author submits a new manuscript.
      await authorPage.goto("/dashboard/articles", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        authorPage.getByRole("heading", { name: "My Articles", exact: true }),
      ).toBeVisible();
      await authorPage.getByRole("button", { name: "Add Article" }).click();
      const submitModal = modalByTitle(authorPage, "Submit New Article");
      await expect(submitModal).toBeVisible();
      await submitModal.locator('input[name="title"]').fill(initialTitle);
      await submitModal.locator('textarea[name="abstract"]').fill(abstractV1);
      await submitModal.locator('input[name="keywords"]').fill(keywords);
      await submitModal
        .getByPlaceholder("Full Name *")
        .fill(`E2E Author ${suffix}`);
      await submitModal.getByPlaceholder("Email").fill(author.email);
      await submitModal
        .getByPlaceholder("Affiliation")
        .fill("E2E Test University");
      await submitModal
        .getByPlaceholder("ORCID (0000-0000-0000-0000)")
        .fill("0000-0002-1825-0097");
      await submitModal
        .getByRole("radio", { name: /Set as Corresponding Author/i })
        .check();
      await submitModal
        .locator('input[type="file"]')
        .setInputFiles(uploadPayload(`e2e-manuscript-${suffix}.pdf`));
      await submitModal
        .getByRole("button", { name: "Submit Article", exact: true })
        .click();
      await expectAlert(
        authorPage,
        "Success!",
        "Article submitted successfully",
      );
      await expect(authorPage.getByText(initialTitle, { exact: true })).toBeVisible();

      let submittedArticle = null;
      await expect
        .poll(
          async () => {
            submittedArticle = await findArticleByTitle(initialTitle);
            return Boolean(submittedArticle);
          },
          { message: "Submitted article should exist in MongoDB" },
        )
        .toBe(true);
      const articleId = submittedArticle._id.toString();
      expect(submittedArticle.status).toBe("submitted");
      expect(submittedArticle.version).toBe(1);
      const v1File = submittedArticle.manuscriptFile;
      expect(fs.existsSync(uploadAbsolutePath(v1File))).toBeTruthy();

      // 2. Author edits title/abstract while submitted.
      const submittedRow = authorPage
        .locator("tbody tr")
        .filter({ hasText: initialTitle })
        .first();
      await submittedRow.getByTitle("Edit article").click();
      const editModal = modalByTitle(authorPage, "Edit Article");
      await expect(editModal).toBeVisible();
      await editModal.locator('input[name="title"]').fill(revisedTitle);
      await editModal.locator('textarea[name="abstract"]').fill(abstractV2);
      await editModal
        .getByRole("button", { name: "Update Article", exact: true })
        .click();
      await expectAlert(authorPage, "Success!", "Article updated successfully");
      await expect(authorPage.getByText(revisedTitle, { exact: true })).toBeVisible();

      const editedArticle = await findArticleById(articleId);
      expect(editedArticle.title).toBe(revisedTitle);
      expect(editedArticle.abstract).toBe(abstractV2);
      expect(editedArticle.status).toBe("submitted");
      expect(editedArticle.version).toBe(1);

      // 3. Editor assigns reviewer with deadlines.
      await searchAndOpenArticle(editorPage, revisedTitle);
      await editorPage
        .getByRole("button", { name: "Assign Reviewers", exact: true })
        .click();
      await assignReviewerThroughUi(editorPage, {
        reviewer,
        volume: null,
      });
      await expect(editorPage.getByText("Under Review", { exact: true }).first()).toBeVisible();

      const assignedArticle = await pollArticle(
        articleId,
        (current) => current.status === "under_review",
        "Article should move to under_review after reviewer assignment",
      );
      expect(assignedArticle.assignedReviewers).toHaveLength(1);
      expect(assignedArticle.assignedReviewers[0].status).toBe("pending");
      expect(assignedArticle.assignedReviewers[0].invitationDeadline).toBeTruthy();
      expect(assignedArticle.assignedReviewers[0].reviewDeadline).toBeTruthy();

      // 4. Author cannot delete once under review.
      await authorPage.goto("/dashboard/articles", {
        waitUntil: "domcontentloaded",
      });
      const underReviewRow = authorPage
        .locator("tbody tr")
        .filter({ hasText: revisedTitle })
        .first();
      await underReviewRow.getByTitle("Delete article").click();
      const deleteConfirm = modalByTitle(authorPage, "Delete Article?");
      await deleteConfirm
        .getByRole("button", { name: "Yes, delete it", exact: true })
        .click();
      await expectAlert(
        authorPage,
        "Delete Failed",
        /only be deleted while their status is submitted/i,
      );
      expect((await findArticleById(articleId)).status).toBe("under_review");

      // 5. Reviewer accepts invitation and submits review v1.
      await reviewerPage.goto("/dashboard/review-articles", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        reviewerPage.getByRole("heading", {
          name: "My Review Articles",
          exact: true,
        }),
      ).toBeVisible();
      await expect(reviewerPage.getByText(revisedTitle, { exact: true })).toBeVisible();
      await reviewerPage
        .locator("div.bg-white.border")
        .filter({ hasText: revisedTitle })
        .first()
        .getByRole("button", { name: "See Details" })
        .click();
      await expect(reviewerPage).toHaveURL(
        new RegExp(`/dashboard/review-article-details/${articleId}$`),
      );
      await expect(
        reviewerPage.getByRole("heading", { name: "Article Details", exact: true }),
      ).toBeVisible();
      await acceptInvitationThroughUi(reviewerPage);
      await submitReviewThroughUi(reviewerPage, {
        recommendation: "minor_revision",
        authorComment: `E2E review v1 author feedback ${suffix}`,
        privateComment: `E2E review v1 private comment ${suffix}`,
      });

      const reviewsV1 = await findReviews(articleId, 1);
      expect(reviewsV1).toHaveLength(1);
      expect(reviewsV1[0].recommendation).toBe("minor_revision");
      expect(reviewsV1[0].commentsToAuthor).toContain("review v1 author feedback");

      // 6. Editor requests revision.
      await openAllArticleDetails(editorPage, articleId);
      await expect(editorPage.getByText("Under Review", { exact: true }).first()).toBeVisible();
      await editorPage
        .getByRole("button", { name: "Request Revision", exact: true })
        .click();
      const revisionModal = modalByTitle(editorPage, "Request Revision");
      await expect(revisionModal).toBeVisible();
      await revisionModal
        .locator('input[name="revisionType"][value="minor_revision"]')
        .check();
      await revisionModal
        .getByPlaceholder(/Explain the required revisions/i)
        .fill(
          `[E2E] Please revise the methods section.\nClarify the sample.\nExpand the results discussion.\nUpdate references.`,
        );
      await revisionModal
        .getByRole("button", { name: "Send Revision Request", exact: true })
        .click();
      await expectAlert(editorPage, "Revision Requested", /minor revisions/i);
      const revisionRequired = await pollArticle(
        articleId,
        (current) => current.status === "revision_required",
        "Article should move to revision_required",
      );
      expect(revisionRequired.editorCommentsToAuthor).toHaveLength(1);

      // 7. Author uploads revised PDF -> version 2, revised status.
      await authorPage.goto("/dashboard/articles", {
        waitUntil: "domcontentloaded",
      });
      const revisionRow = authorPage
        .locator("tbody tr")
        .filter({ hasText: revisedTitle })
        .first();
      await revisionRow.getByTitle("Edit article").click();
      const revisionEditModal = modalByTitle(authorPage, "Edit Article");
      await revisionEditModal
        .locator('input[type="file"]')
        .setInputFiles(uploadPayload(`e2e-revised-manuscript-${suffix}.pdf`));
      await revisionEditModal
        .getByRole("button", { name: "Update Article", exact: true })
        .click();
      await expectAlert(authorPage, "Success!", "Article updated successfully");
      const revisedArticle = await pollArticle(
        articleId,
        (current) => current.version === 2 && current.status === "revised",
        "Article should move to revision version 2 with revised status",
      );
      expect(revisedArticle.manuscriptFile).not.toBe(v1File);
      expect(fs.existsSync(uploadAbsolutePath(revisedArticle.manuscriptFile))).toBeTruthy();

      // 8. Editor re-assigns reviewer for v2; reviewer accepts and submits review v2.
      await openAllArticleDetails(editorPage, articleId);
      await expect(editorPage.getByText("Revised", { exact: true }).first()).toBeVisible();
      await editorPage
        .getByRole("button", { name: "Assign Reviewers", exact: true })
        .click();
      await assignReviewerThroughUi(editorPage, {
        reviewer,
        volume: null,
      });
      const reassigned = await pollArticle(
        articleId,
        (current) => {
          const assignment = current.assignedReviewers?.[0];
          return (
            current.status === "under_review" &&
            assignment?.status === "pending" &&
            assignment?.invitationResponse === null
          );
        },
        "Reviewer should be reassigned for the revised version",
      );
      expect(reassigned.version).toBe(2);

      await reviewerPage.goto("/dashboard/review-articles", {
        waitUntil: "domcontentloaded",
      });
      await expect(reviewerPage.getByText("Version 2", { exact: true }).first()).toBeVisible();
      await reviewerPage
        .locator("div.bg-white.border")
        .filter({ hasText: revisedTitle })
        .first()
        .getByRole("button", { name: "See Details" })
        .click();
      await acceptInvitationThroughUi(reviewerPage);
      await submitReviewThroughUi(reviewerPage, {
        recommendation: "accept",
        authorComment: `E2E review v2 author feedback ${suffix}`,
        privateComment: `E2E review v2 private comment ${suffix}`,
      });
      const reviewsV2 = await findReviews(articleId, 2);
      expect(reviewsV2).toHaveLength(1);
      expect(reviewsV2[0].recommendation).toBe("accept");

      // 9. Editor accepts the article.
      await openAllArticleDetails(editorPage, articleId);
      await editorPage
        .getByRole("button", { name: "Accept", exact: true })
        .click();
      const acceptConfirm = modalByTitle(editorPage, "Accept this article?");
      await acceptConfirm
        .getByRole("button", { name: "Yes, accept", exact: true })
        .click();
      await expectAlert(
        editorPage,
        "Article accepted",
        /marked as accepted/i,
      );
      const accepted = await pollArticle(
        articleId,
        (current) => current.status === "accepted",
        "Article should move to accepted",
      );
      expect(accepted.acceptedBy?.toString()).toBe(editor._id.toString());

      // 10. Admin uploads proof copy, creates issue, publishes.
      await adminPage.goto("/dashboard/accepted-articles", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        adminPage.getByRole("heading", {
          name: "Accepted Articles",
          exact: true,
        }),
      ).toBeVisible();
      const acceptedRow = adminPage
        .locator("tbody tr")
        .filter({ hasText: revisedTitle })
        .first();
      await expect(acceptedRow).toBeVisible();
      await acceptedRow.getByTitle("View Details").click();
      await expect(adminPage).toHaveURL(
        new RegExp(`/dashboard/accepted-articles/${articleId}$`),
      );
      await expect(
        adminPage.getByRole("heading", { name: revisedTitle, exact: true }),
      ).toBeVisible();
      await adminPage
        .getByRole("button", { name: "Upload Proof Copy", exact: true })
        .first()
        .click();
      const proofModal = modalByTitle(adminPage, "Upload Proof Copy");
      await proofModal
        .locator('input[type="file"]')
        .setInputFiles(uploadPayload(`e2e-proof-${suffix}.pdf`));
      await proofModal.getByRole("button", { name: "Upload", exact: true }).click();
      await expectAlert(
        adminPage,
        "Proof Copy Uploaded!",
        "Proof copy has been uploaded successfully",
      );
      const withProof = await pollArticle(
        articleId,
        (current) => Boolean(current.proofCopyFile),
        "Proof copy should be attached to article",
      );
      expect(fs.existsSync(uploadAbsolutePath(withProof.proofCopyFile))).toBeTruthy();

      const issueVolume = await getNextIssueVolume();
      const issueNumber = 1;
      const issueYear = new Date().getFullYear();
      const issueDescription = `[E2E ${suffix}] Issue`;

      await adminPage.goto("/dashboard/issues", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        adminPage.getByRole("heading", { name: "Journal Issues", exact: true }),
      ).toBeVisible();
      await adminPage
        .getByRole("button", { name: "Create New Issue", exact: true })
        .click();
      const issueModal = modalByTitle(adminPage, "Create New Issue");
      await issueModal.locator('input[name="volume"]').fill(String(issueVolume));
      await issueModal.locator('input[name="number"]').fill(String(issueNumber));
      await issueModal.locator('input[name="year"]').fill(String(issueYear));
      await issueModal
        .locator('input[name="title"]')
        .fill(`[E2E] Issue ${suffix}`);
      await issueModal.locator('textarea[name="description"]').fill(issueDescription);
      await issueModal
        .getByRole("button", { name: "Create Issue", exact: true })
        .click();
      await expectAlert(adminPage, "Success", /Issue created successfully/i);

      let issue = null;
      await expect
        .poll(async () => {
          const list = await findIssuesByDescription(issueDescription);
          issue = list[0] || null;
          return Boolean(issue);
        })
        .toBe(true);
      const issueId = issue._id.toString();

      await adminPage.goto(`/dashboard/accepted-articles/${articleId}`, {
        waitUntil: "domcontentloaded",
      });
      await expect(
        adminPage.getByRole("heading", { name: revisedTitle, exact: true }),
      ).toBeVisible();
      await adminPage
        .getByRole("button", { name: "Publish Article", exact: true })
        .click();
      const publishModal = modalByTitle(adminPage, "Publish Article to Issue");
      await expect(publishModal).toBeVisible();
      await expect(publishModal.locator("select")).toBeVisible();
      await publishModal
        .locator("select")
        .selectOption({
          label: `Volume ${issueVolume}, Issue ${issueNumber} (${issueYear})`,
        });
      await publishModal
        .getByRole("button", { name: "Publish Article", exact: true })
        .click();
      await expectAlert(
        adminPage,
        "Published!",
        /Article has been published successfully/i,
      );

      const published = await pollArticle(
        articleId,
        (current) => current.status === "published",
        "Article should move to published",
      );
      expect(published.issue?.toString()).toBe(issueId);
      expect(published.publishedDate).toBeTruthy();
      const publishedIssue = await findIssueById(issueId);
      expect(
        publishedIssue.articles.map((id) => id.toString()),
      ).toContain(articleId);

      // 11. Verify immediate public rendering.
      publicContext = await browser.newContext({
        baseURL: FRONTEND_BASE,
        viewport: testInfo.project.use.viewport,
      });
      const publicPage = await publicContext.newPage();
      const publicMonitor = monitorPage(publicPage);

      await publicPage.goto("/current-issue", {
        waitUntil: "domcontentloaded",
      });
      await expect(
        publicPage.getByRole("heading", { name: "Current Issue", exact: true }),
      ).toBeVisible();
      await expect(
        publicPage.getByText(
          `Volume ${issueVolume}, Issue ${issueNumber}`,
          { exact: false },
        ).first(),
      ).toBeVisible();
      await expect(
        publicPage.getByText(revisedTitle, { exact: true }).first(),
      ).toBeVisible();

      await publicPage.goto("/archives", { waitUntil: "domcontentloaded" });
      await expect(
        publicPage.getByRole("heading", { name: "Archives", exact: true }),
      ).toBeVisible();
      const issueLink = publicPage
        .locator(`a[href="/archives/${issueVolume}/${issueNumber}"]`)
        .first();
      await expect(issueLink).toBeVisible();
      const issueRow = publicPage
        .locator("div.divide-y > div")
        .filter({ has: issueLink });
      await expect(issueRow).toContainText(
        `Volume ${issueVolume}, Issue ${issueNumber}`,
      );
      await issueLink.click();
      await expect(publicPage).toHaveURL(
        new RegExp(`/archives/${issueVolume}/${issueNumber}$`),
      );
      await expect(
        publicPage
          .getByRole("heading", {
            name: `Volume ${issueVolume}, Issue ${issueNumber}`,
            exact: true,
          })
          .first(),
      ).toBeVisible();
      await expect(
        publicPage.getByText(revisedTitle, { exact: true }).first(),
      ).toBeVisible();

      await publicPage.goto("/", { waitUntil: "domcontentloaded" });
      await expect(
        publicPage.getByRole("heading", {
          name: "Latest Published Articles",
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        publicPage.getByText(revisedTitle, { exact: true }).first(),
      ).toBeVisible();

      await publicPage.goto(
        `/archives/${issueVolume}/${issueNumber}/${articleId}`,
        { waitUntil: "domcontentloaded" },
      );
      await expect(
        publicPage.getByRole("heading", { name: revisedTitle, exact: true }),
      ).toBeVisible();
      publicMonitor.expectClean();

      for (const { monitor } of rolePages) {
        expect(monitor.pageErrors, "Lifecycle page errors").toEqual([]);
      }
    } finally {
      await publicContext?.close();
      for (const { context } of rolePages) {
        await context.close();
      }
    }
  });
});
