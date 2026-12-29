import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

process.env.NODE_ENV = "test";
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.BASE_URL = "http://localhost:3000";
process.env.ACCESS_TOKEN_SECRET = "test-access-token-secret";
process.env.REFRESH_TOKEN_SECRET = "test-refresh-token-secret";
process.env.ACCESS_TOKEN_EXPIRY = "15m";
process.env.REFRESH_TOKEN_EXPIRY = "7d";
process.env.ACCESS_TOKEN_COOKIE_MAX_AGE = "900000";
process.env.REFRESH_TOKEN_COOKIE_MAX_AGE = "604800000";
process.env.RESET_PASSWORD_TOKEN_EXPIRE_MINUTES = "15";
process.env.RESET_VERIFY_PROFILE_TOKEN_EXPIRE_MINUTES = "15";
process.env.ENABLE_EMAIL_DELIVERY = "false";
process.env.ENABLE_REVIEW_REMINDERS = "false";

const ORIGIN = process.env.FRONTEND_URL;

let app;
let mongo;
let User;
let Article;
let Issue;
let Review;
let hashToken;
let forgotPasswordService;

const withOrigin = (agentRequest) => agentRequest.set("Origin", ORIGIN);

const registerUser = async ({
  name = "Test User",
  username,
  email,
  password = "StrongPass1",
} = {}) =>
  request(app).post("/api/v1/auth/register").send({
    name,
    username,
    email,
    password,
    captchaToken: "test",
  });

const login = async (email, password = "StrongPass1") =>
  request(app).post("/api/v1/auth/login").send({
    email,
    password,
    captchaToken: "test",
  });

const loginAgent = async (email, password = "StrongPass1") => {
  const agent = request.agent(app);
  const response = await agent.post("/api/v1/auth/login").send({
    email,
    password,
    captchaToken: "test",
  });
  assert.equal(response.status, 200, JSON.stringify(response.body));
  return { agent, response };
};

const createActor = async ({ name, username, email, role }) => {
  const registration = await registerUser({ name, username, email });
  assert.equal(registration.status, 201, JSON.stringify(registration.body));
  if (role) {
    await User.updateOne({ email }, { $set: { role } });
  }
  const { agent } = await loginAgent(email);
  return agent;
};

before(async () => {
  mongo = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });
  await mongoose.connect(mongo.getUri(), { dbName: "jms_test" });

  ({ default: app } = await import("../src/app.js"));
  ({ User } = await import("../src/models/user.model.js"));
  ({ Article } = await import("../src/models/article.model.js"));
  ({ Issue } = await import("../src/models/issue.model.js"));
  ({ Review } = await import("../src/models/review.model.js"));
  ({ hashToken } = await import("../src/utils/tokenHash.js"));
  ({ forgotPasswordService } = await import(
    "../src/modules/auth/auth.services.js"
  ));

  await Promise.all([
    User.init(),
    Article.init(),
    Issue.init(),
    Review.init(),
  ]);
});

beforeEach(async () => {
  await Promise.all([
    Review.deleteMany({}),
    Article.deleteMany({}),
    Issue.deleteMany({}),
    User.deleteMany({}),
  ]);
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  if (mongo) await mongo.stop();
});

describe("authentication and security", () => {
  test("rejects weak passwords and duplicate registrations", async () => {
    const weak = await registerUser({
      username: "weakuser",
      email: "weak@example.test",
      password: "weak",
    });
    assert.equal(weak.status, 400);

    const valid = await registerUser({
      username: "validuser",
      email: "valid@example.test",
    });
    assert.equal(valid.status, 201);

    const duplicate = await registerUser({
      username: "otheruser",
      email: "valid@example.test",
    });
    assert.equal(duplicate.status, 409);
  });

  test("stores hashed refresh tokens and validates refresh against the hash", async () => {
    await registerUser({
      username: "refreshuser",
      email: "refresh@example.test",
    });
    const { response } = await loginAgent("refresh@example.test");

    const refreshCookie = (response.headers["set-cookie"] || []).find((cookie) =>
      cookie.startsWith("refreshToken="),
    );
    assert.ok(refreshCookie, "refresh token cookie should be set");
    const rawRefreshToken = refreshCookie.split(";")[0].split("=")[1];

    const user = await User.findOne({ email: "refresh@example.test" }).select(
      "+refreshToken",
    );
    assert.notEqual(user.refreshToken, rawRefreshToken);
    assert.equal(user.refreshToken, hashToken(rawRefreshToken));
  });

  test("rejects banned and inactive logins with 403", async () => {
    await registerUser({
      username: "banneduser",
      email: "banned@example.test",
    });

    await User.updateOne(
      { email: "banned@example.test" },
      { $set: { isBanned: true } },
    );
    const banned = await login("banned@example.test");
    assert.equal(banned.status, 403);

    await User.updateOne(
      { email: "banned@example.test" },
      { $set: { isBanned: false, isActive: false } },
    );
    const inactive = await login("banned@example.test");
    assert.equal(inactive.status, 403);
  });

  test("requires captcha for forgot-password and hashes reset tokens", async () => {
    await registerUser({
      username: "resetuser",
      email: "reset@example.test",
    });

    const missingCaptcha = await request(app)
      .post("/api/v1/auth/forgot-password")
      .send({ email: "reset@example.test" });
    assert.equal(missingCaptcha.status, 400);

    const forgot = await request(app)
      .post("/api/v1/auth/forgot-password")
      .send({ email: "reset@example.test", captchaToken: "test" });
    assert.equal(forgot.status, 200);

    const { token } = await forgotPasswordService("reset@example.test");
    const user = await User.findOne({ email: "reset@example.test" }).select(
      "+resetPasswordToken",
    );
    assert.notEqual(user.resetPasswordToken, token);
    assert.equal(user.resetPasswordToken, hashToken(token));

    const reset = await request(app)
      .post(`/api/v1/auth/reset-password/${token}`)
      .send({ newPassword: "NewStrong1" });
    assert.equal(reset.status, 200);

    const oldLogin = await login("reset@example.test", "StrongPass1");
    assert.equal(oldLogin.status, 401);
    const newLogin = await login("reset@example.test", "NewStrong1");
    assert.equal(newLogin.status, 200);
  });

  test("enforces password strength on authenticated password change", async () => {
    await registerUser({
      username: "pwchange",
      email: "pwchange@example.test",
    });
    const { agent } = await loginAgent("pwchange@example.test");

    const weak = await withOrigin(
      agent.post("/api/v1/auth/reset-password"),
    ).send({ oldPassword: "StrongPass1", newPassword: "weak" });
    assert.equal(weak.status, 400);

    const valid = await withOrigin(
      agent.post("/api/v1/auth/reset-password"),
    ).send({ oldPassword: "StrongPass1", newPassword: "NewStrong1" });
    assert.equal(valid.status, 200);

    const refreshAfterChange = await withOrigin(
      agent.post("/api/v1/auth/refresh-token"),
    );
    assert.equal(refreshAfterChange.status, 401);
  });

  test("blocks cookie-authenticated mutations with missing or foreign Origin", async () => {
    await registerUser({
      username: "originuser",
      email: "origin@example.test",
    });
    const { agent } = await loginAgent("origin@example.test");

    const noOrigin = await agent.post("/api/v1/auth/logout");
    assert.equal(noOrigin.status, 403);

    const badOrigin = await agent
      .post("/api/v1/auth/logout")
      .set("Origin", "https://evil.example");
    assert.equal(badOrigin.status, 403);

    const allowed = await withOrigin(agent.post("/api/v1/auth/logout"));
    assert.equal(allowed.status, 200);
  });
});

describe("role authorization", () => {
  test("returns 403 when a non-admin calls admin routes", async () => {
    const author = await createActor({
      name: "Regular Author",
      username: "regularauthor",
      email: "regular@example.test",
    });

    const listUsers = await author.get("/api/v1/admin/all-users");
    assert.equal(listUsers.status, 403);

    const createIssue = await withOrigin(
      author.post("/api/v1/admin/create-issue"),
    ).send({ volume: 1, number: 1, year: 2026 });
    assert.equal(createIssue.status, 403);
  });
});

describe("transactional cleanup", () => {
  test("admin user deletion removes the user, owned articles, and reviews", async () => {
    const admin = await createActor({
      name: "Cleanup Admin",
      username: "cleanupadmin",
      email: "cleanupadmin@example.test",
      role: "admin",
    });
    await registerUser({
      name: "Cleanup Author",
      username: "cleanupauthor",
      email: "cleanupauthor@example.test",
    });
    const author = await User.findOne({
      email: "cleanupauthor@example.test",
    });
    const article = await Article.create({
      title: "Cleanup article",
      abstract: "To be removed with its owner.",
      keywords: ["cleanup"],
      manuscriptFile: "https://test.cloudinary.local/cleanup.pdf",
      owner: { userId: author._id },
      authors: [{ name: "Cleanup Author" }],
      status: "submitted",
    });
    const review = await Review.create({
      articleId: article._id,
      reviewerId: author._id,
      version: 1,
      recommendation: "accept",
    });

    const response = await withOrigin(
      admin.delete(`/api/v1/admin/user/${author._id}`),
    );
    assert.equal(response.status, 200, JSON.stringify(response.body));
    assert.equal(await User.findById(author._id), null);
    assert.equal(await Article.findById(article._id), null);
    assert.equal(await Review.findById(review._id), null);
  });
});

describe("article lifecycle", () => {
  test("runs submit -> review -> revision -> re-review -> accept -> publish", async () => {
    const author = await createActor({
      name: "Lifecycle Author",
      username: "lifecycleauthor",
      email: "author@example.test",
      role: "author",
    });
    const reviewer = await createActor({
      name: "Lifecycle Reviewer",
      username: "lifecyclereviewer",
      email: "reviewer@example.test",
      role: "reviewer",
    });
    const admin = await createActor({
      name: "Lifecycle Admin",
      username: "lifecycleadmin",
      email: "admin@example.test",
      role: "admin",
    });

    const reviewerUser = await User.findOne({ email: "reviewer@example.test" });

    const submit = await withOrigin(
      author.post("/api/v1/articles/submit"),
    )
      .field("title", "Lifecycle test manuscript")
      .field("abstract", "A complete lifecycle smoke test.")
      .field("keywords", "testing, workflow")
      .field(
        "authors",
        JSON.stringify([
          {
            name: "Lifecycle Author",
            email: "author@example.test",
            isCorresponding: true,
          },
        ]),
      )
      .attach("manuscript", Buffer.from("%PDF-1.4 version one"), {
        filename: "manuscript-v1.pdf",
        contentType: "application/pdf",
      });
    assert.equal(submit.status, 201, JSON.stringify(submit.body));
    const articleId = submit.body.data._id;

    const invitationDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const reviewDeadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    const assignV1 = await withOrigin(
      admin.post(`/api/v1/admin/${articleId}/assign-reviewers`),
    ).send({
      reviewers: [
        {
          reviewerId: reviewerUser._id.toString(),
          invitationDeadline: invitationDeadline.toISOString(),
          reviewDeadline: reviewDeadline.toISOString(),
        },
      ],
    });
    assert.equal(assignV1.status, 200, JSON.stringify(assignV1.body));
    assert.equal(assignV1.body.data.status, "under_review");

    const deleteAfterReviewStarts = await withOrigin(
      author.delete(`/api/v1/profile/articles/${articleId}`),
    );
    assert.equal(deleteAfterReviewStarts.status, 400);

    const acceptInvitationV1 = await withOrigin(
      reviewer.patch(
        `/api/v1/articles/${articleId}/invitation-response`,
      ),
    ).send({ response: "accepted" });
    assert.equal(
      acceptInvitationV1.status,
      200,
      JSON.stringify(acceptInvitationV1.body),
    );

    const reviewV1 = await withOrigin(
      reviewer.post(`/api/v1/articles/${articleId}/reviews`),
    ).send({
      recommendation: "minor_revision",
      commentsToAuthor: "Please revise the methods section.",
      commentsToEditor: "Private note for round one.",
    });
    assert.equal(reviewV1.status, 201, JSON.stringify(reviewV1.body));
    assert.equal(reviewV1.body.data.version, 1);

    const revision = await withOrigin(
      admin.put(`/api/v1/articles/${articleId}/revision-required`),
    ).send({
      message: "Revise the methods section and resubmit.",
      revisionType: "minor_revision",
    });
    assert.equal(revision.status, 200, JSON.stringify(revision.body));

    const resubmit = await withOrigin(
      author.put(`/api/v1/articles/${articleId}`),
    ).attach("manuscript", Buffer.from("%PDF-1.4 version two"), {
      filename: "manuscript-v2.pdf",
      contentType: "application/pdf",
    });
    assert.equal(resubmit.status, 200, JSON.stringify(resubmit.body));
    assert.equal(resubmit.body.data.status, "revised");
    assert.equal(resubmit.body.data.version, 2);

    const reassignV2 = await withOrigin(
      admin.post(`/api/v1/admin/${articleId}/assign-reviewers`),
    ).send({
      reviewers: [
        {
          reviewerId: reviewerUser._id.toString(),
          invitationDeadline: new Date(
            Date.now() + 2 * 24 * 60 * 60 * 1000,
          ).toISOString(),
          reviewDeadline: new Date(
            Date.now() + 4 * 24 * 60 * 60 * 1000,
          ).toISOString(),
        },
      ],
    });
    assert.equal(reassignV2.status, 200, JSON.stringify(reassignV2.body));
    assert.equal(reassignV2.body.data.status, "under_review");

    const acceptInvitationV2 = await withOrigin(
      reviewer.patch(
        `/api/v1/articles/${articleId}/invitation-response`,
      ),
    ).send({ response: "accepted" });
    assert.equal(acceptInvitationV2.status, 200);

    const reviewV2 = await withOrigin(
      reviewer.post(`/api/v1/articles/${articleId}/reviews`),
    ).send({
      recommendation: "accept",
      commentsToAuthor: "The revision resolves my concerns.",
      commentsToEditor: "Recommend acceptance for round two.",
    });
    assert.equal(reviewV2.status, 201, JSON.stringify(reviewV2.body));
    assert.equal(reviewV2.body.data.version, 2);

    const duplicateReview = await withOrigin(
      reviewer.post(`/api/v1/articles/${articleId}/reviews`),
    ).send({
      recommendation: "accept",
      commentsToAuthor: "Duplicate for the same version.",
    });
    assert.equal(duplicateReview.status, 400);

    const rounds = await Review.find({
      articleId,
      reviewerId: reviewerUser._id,
    }).sort({ version: 1 });
    assert.deepEqual(
      rounds.map((review) => review.version),
      [1, 2],
    );

    const accept = await withOrigin(
      admin.put(`/api/v1/articles/${articleId}/accept`),
    );
    assert.equal(accept.status, 200, JSON.stringify(accept.body));

    const createIssue = await withOrigin(
      admin.post("/api/v1/admin/create-issue"),
    ).send({
      volume: 1,
      number: 1,
      year: 2026,
      description: "Lifecycle test issue",
    });
    assert.equal(createIssue.status, 201, JSON.stringify(createIssue.body));
    const issueId = createIssue.body.data._id;

    const publish = await withOrigin(
      admin.put(`/api/v1/admin/${articleId}/publish`),
    ).send({ issueId });
    assert.equal(publish.status, 200, JSON.stringify(publish.body));

    const finalArticle = await Article.findById(articleId);
    assert.equal(finalArticle.status, "published");
    assert.equal(finalArticle.version, 2);
    const finalIssue = await Issue.findById(issueId);
    assert.ok(
      finalIssue.articles.some((id) => id.toString() === articleId),
      "published article should be linked in the issue",
    );
  });
});
