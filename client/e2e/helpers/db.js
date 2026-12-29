import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const repoRoot = path.resolve(__dirname, "../../..");
export const serverDir = path.join(repoRoot, "server");
export const uploadsDir = path.join(serverDir, "uploads");
export const baselinePath = path.join(
  os.tmpdir(),
  "jms-playwright-baseline.json",
);

const env = loadServerEnv();
const requireServer = createRequire(path.join(serverDir, "package.json"));
const { MongoClient, ObjectId } = requireServer("mongodb");
const bcrypt = requireServer("bcrypt");
const jwt = requireServer("jsonwebtoken");

let clientPromise = null;

function loadServerEnv() {
  const values = { ...process.env };
  const raw = fs.readFileSync(path.join(serverDir, ".env"), "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

async function getClient() {
  if (!clientPromise) {
    const client = new MongoClient(env.MONGO_URI);
    clientPromise = client.connect().then(() => client);
  }
  return clientPromise;
}

export async function getDb() {
  const client = await getClient();
  return client.db(env.DB_NAME);
}

export async function closeDb() {
  if (!clientPromise) return;
  const client = await clientPromise;
  clientPromise = null;
  await client.close();
}

export function objectId(value) {
  return value instanceof ObjectId ? value : new ObjectId(value);
}

export function uniqueSuffix() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function serializeMongoValue(value) {
  if (value instanceof ObjectId) {
    return { $oid: value.toHexString() };
  }
  if (value instanceof Date) {
    return { $date: value.toISOString() };
  }
  if (Array.isArray(value)) {
    return value.map(serializeMongoValue);
  }
  if (value && typeof value === "object") {
    const output = {};
    for (const [key, nested] of Object.entries(value)) {
      output[key] = serializeMongoValue(nested);
    }
    return output;
  }
  return value;
}

function deserializeMongoValue(value) {
  if (Array.isArray(value)) {
    return value.map(deserializeMongoValue);
  }
  if (value && typeof value === "object") {
    if (typeof value.$oid === "string" && Object.keys(value).length === 1) {
      return new ObjectId(value.$oid);
    }
    if (typeof value.$date === "string" && Object.keys(value).length === 1) {
      return new Date(value.$date);
    }
    const output = {};
    for (const [key, nested] of Object.entries(value)) {
      output[key] = deserializeMongoValue(nested);
    }
    return output;
  }
  return value;
}

function readBaselineFile() {
  return deserializeMongoValue(
    JSON.parse(fs.readFileSync(baselinePath, "utf8")),
  );
}

export async function createUser({
  role = "author",
  name,
  username,
  email,
  password = "DemoPass1",
  isActive = true,
  isBanned = false,
  isVerified = true,
  expertise,
  overrides = {},
} = {}) {
  const suffix = uniqueSuffix();
  const now = new Date();
  const doc = {
    name: name || `E2E ${role} ${suffix}`,
    username: username || `e2e_${role}_${suffix}`,
    email: email || `e2e.${role}.${suffix}@e2e.test`,
    password: await bcrypt.hash(password, 10),
    organization: "E2E Test University",
    ORCID: "",
    expertise:
      expertise ?? (role === "reviewer" ? ["E2E Testing", "Workflow"] : []),
    bio: "Playwright E2E fixture account",
    profileImage: "",
    role,
    isActive,
    isBanned,
    isVerified,
    socialLinks: {},
    roleRequest: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
  const db = await getDb();
  const result = await db.collection("users").insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

function buildCookie(name, value, maxAgeMs) {
  return {
    name,
    value,
    domain: "localhost",
    path: "/",
    expires: Math.floor((Date.now() + maxAgeMs) / 1000),
    httpOnly: true,
    secure: false,
    sameSite: "Lax",
  };
}

export async function createSession(
  user,
  { corruptAccess = false, accessTokenOverride } = {},
) {
  const db = await getDb();
  const userId = objectId(user._id);
  const accessMaxAge =
    parseInt(env.ACCESS_TOKEN_COOKIE_MAX_AGE, 10) || 15 * 60 * 1000;
  const refreshMaxAge =
    parseInt(env.REFRESH_TOKEN_COOKIE_MAX_AGE, 10) ||
    7 * 24 * 60 * 60 * 1000;

  const accessToken =
    accessTokenOverride ||
    (corruptAccess
      ? "e2e-invalid-access-token"
      : jwt.sign(
          {
            _id: userId.toString(),
            username: user.username,
            email: user.email,
            role: user.role,
            jti: crypto.randomUUID(),
          },
          env.ACCESS_TOKEN_SECRET,
          { expiresIn: env.ACCESS_TOKEN_EXPIRY || "15m" },
        ));

  const refreshToken = jwt.sign(
    { _id: userId.toString(), jti: crypto.randomUUID() },
    env.REFRESH_TOKEN_SECRET,
    { expiresIn: env.REFRESH_TOKEN_EXPIRY || "7d" },
  );

  await db.collection("users").updateOne(
    { _id: userId },
    { $set: { refreshToken: hashToken(refreshToken), updatedAt: new Date() } },
  );

  return {
    accessToken,
    refreshToken,
    cookies: [
      buildCookie("accessToken", accessToken, accessMaxAge),
      buildCookie("refreshToken", refreshToken, refreshMaxAge),
    ],
  };
}

export async function addSession(context, user, options = {}) {
  const session = await createSession(user, options);
  await context.addCookies(session.cookies);
  return session;
}

export async function getNextIssueVolume() {
  const db = await getDb();
  const latest = await db
    .collection("issues")
    .find({})
    .sort({ volume: -1 })
    .limit(1)
    .next();
  return (latest?.volume || 0) + 1;
}

export async function insertIssue({
  volume,
  number,
  year = new Date().getFullYear(),
  description = `[E2E] Issue ${uniqueSuffix()}`,
  articles = [],
  publishedDate = new Date(),
} = {}) {
  const db = await getDb();
  const now = new Date();
  const doc = {
    volume,
    number,
    year,
    description,
    articles,
    publishedDate,
    createdAt: now,
    updatedAt: now,
  };
  const result = await db.collection("issues").insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

export async function insertArticle({
  owner,
  title,
  abstract = `E2E abstract ${uniqueSuffix()} with enough detail for the manuscript workflow.`,
  keywords = ["E2E Testing", "Workflow", "Manuscript"],
  status = "submitted",
  version = 1,
  assignedReviewers = [],
  reviews = [],
  editorCommentsToAuthor = [],
  history,
  issue,
  publishedDate,
  proofCopyFile = null,
  acceptedBy = null,
  acceptedAt = null,
  manuscriptFile = "uploads/article/demo-rethinking-undergraduate-research-education-in-the-age-.pdf",
  authors,
  createdAt,
} = {}) {
  if (!owner) throw new Error("insertArticle requires an owner");
  const db = await getDb();
  const now = new Date();
  const ownerId = objectId(owner._id);
  const doc = {
    title: title || `[E2E] Seeded Article ${uniqueSuffix()}`,
    abstract,
    keywords,
    manuscriptFile,
    proofCopyFile,
    owner: { userId: ownerId },
    authors: authors || [
      {
        userId: ownerId,
        name: owner.name,
        affiliation: "E2E Test University",
        ORCID: "0000-0002-1825-0097",
        email: owner.email,
        isCorresponding: true,
      },
    ],
    version,
    status,
    assignedReviewers,
    reviews,
    issue,
    publishedDate,
    acceptedBy,
    acceptedAt,
    editorCommentsToAuthor,
    history: history || [
      {
        action: "Article submitted",
        comment: "Initial submission by author",
        editorId: null,
        date: now,
      },
    ],
    createdAt: createdAt || now,
    updatedAt: now,
  };
  const result = await db.collection("articles").insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

export async function insertReview({
  articleId,
  reviewerId,
  version = 1,
  commentsToEditor = "E2E private editor note",
  commentsToAuthor = "E2E author feedback",
  recommendation = "minor_revision",
  reviewFile = "",
  isCompleted = true,
}) {
  const db = await getDb();
  const now = new Date();
  const doc = {
    articleId: objectId(articleId),
    version,
    reviewerId: objectId(reviewerId),
    commentsToEditor,
    commentsToAuthor,
    recommendation,
    reviewFile,
    isCompleted,
    createdAt: now,
    updatedAt: now,
  };
  const result = await db.collection("reviews").insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

export async function findArticleById(id) {
  const db = await getDb();
  return db.collection("articles").findOne({ _id: objectId(id) });
}

export async function findArticleByTitle(title) {
  const db = await getDb();
  return db.collection("articles").findOne({ title });
}

export async function findArticlesByTitle(title) {
  const db = await getDb();
  return db.collection("articles").find({ title }).toArray();
}

export async function findUserById(id) {
  const db = await getDb();
  return db.collection("users").findOne({ _id: objectId(id) });
}

export async function findUserByEmail(email) {
  const db = await getDb();
  return db.collection("users").findOne({ email });
}

export async function findIssueById(id) {
  const db = await getDb();
  return db.collection("issues").findOne({ _id: objectId(id) });
}

export async function findIssuesByDescription(description) {
  const db = await getDb();
  return db.collection("issues").find({ description }).toArray();
}

export async function findReviews(articleId, version) {
  const db = await getDb();
  const query = { articleId: objectId(articleId) };
  if (version !== undefined) query.version = version;
  return db.collection("reviews").find(query).toArray();
}

export async function getSettingsDoc() {
  const db = await getDb();
  return db.collection("settings").findOne({});
}

export async function restoreSettingsDoc(doc) {
  const db = await getDb();
  if (!doc) {
    await db.collection("settings").deleteMany({});
    return;
  }
  await db
    .collection("settings")
    .replaceOne({ _id: doc._id }, doc, { upsert: true });
}

export function uploadAbsolutePath(relativePath) {
  return path.join(serverDir, relativePath);
}

function walkFiles(directory, base = directory) {
  if (!fs.existsSync(directory)) return [];
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(walkFiles(full, base));
    } else if (entry.isFile()) {
      files.push(path.relative(base, full).split(path.sep).join("/"));
    }
  }
  return files.sort();
}

async function listUploadFiles() {
  return walkFiles(uploadsDir);
}

async function collectionCounts(db) {
  const counts = {};
  for (const name of ["users", "articles", "issues", "reviews", "settings"]) {
    counts[name] = await db.collection(name).countDocuments({});
  }
  return counts;
}

export async function cleanupWithBaseline(baseline) {
  const db = await getDb();
  const users = db.collection("users");
  const articles = db.collection("articles");
  const issues = db.collection("issues");
  const reviews = db.collection("reviews");

  const qaUsers = await users
    .find({
      $or: [
        { username: /^e2e[_-]/i },
        { email: /@e2e\.test$/i },
      ],
    })
    .toArray();
  const qaUserIds = qaUsers.map((user) => user._id);

  const qaArticles = await articles
    .find({
      $or: [
        { title: /^\[E2E/i },
        { "owner.userId": { $in: qaUserIds } },
      ],
    })
    .toArray();
  const qaArticleIds = qaArticles.map((article) => article._id);
  const issueIdsFromArticles = qaArticles
    .map((article) => article.issue)
    .filter(Boolean);

  const qaIssues = await issues
    .find({
      $or: [
        { description: /^\[E2E/i },
        { _id: { $in: issueIdsFromArticles } },
      ],
    })
    .toArray();
  const qaIssueIds = qaIssues.map((issue) => issue._id);

  const reviewDelete = await reviews.deleteMany({
    $or: [
      { articleId: { $in: qaArticleIds } },
      { reviewerId: { $in: qaUserIds } },
    ],
  });

  const articleDelete = await articles.deleteMany({
    _id: { $in: qaArticleIds },
  });
  const issueDelete = await issues.deleteMany({ _id: { $in: qaIssueIds } });
  const userDelete = await users.deleteMany({ _id: { $in: qaUserIds } });

  if (baseline.setting) {
    await db
      .collection("settings")
      .replaceOne({ _id: baseline.setting._id }, baseline.setting, {
        upsert: true,
      });
  } else {
    await db.collection("settings").deleteMany({});
  }

  const baselineUploads = new Set(baseline.uploads || []);
  const currentUploads = await listUploadFiles();
  const removedFiles = [];
  for (const relative of currentUploads) {
    if (!baselineUploads.has(relative)) {
      const absolute = path.join(uploadsDir, relative);
      if (fs.existsSync(absolute)) {
        fs.unlinkSync(absolute);
        removedFiles.push(relative);
      }
    }
  }

  return {
    removed: {
      users: userDelete.deletedCount,
      articles: articleDelete.deletedCount,
      issues: issueDelete.deletedCount,
      reviews: reviewDelete.deletedCount,
      uploads: removedFiles.length,
    },
    counts: await collectionCounts(db),
  };
}

export async function prepareBaseline() {
  if (fs.existsSync(baselinePath)) {
    try {
      const previous = readBaselineFile();
      await cleanupWithBaseline(previous);
      fs.unlinkSync(baselinePath);
    } catch {
      // Ignore a corrupt stale baseline and start from the current live state.
    }
  }

  const db = await getDb();
  const baseline = {
    createdAt: new Date().toISOString(),
    setting: await db.collection("settings").findOne({}),
    uploads: await listUploadFiles(),
    counts: await collectionCounts(db),
  };
  fs.writeFileSync(
    baselinePath,
    JSON.stringify(serializeMongoValue(baseline)),
  );
  await closeDb();
  return baseline;
}

export async function restoreBaseline() {
  if (!fs.existsSync(baselinePath)) {
    throw new Error(`Missing E2E baseline file at ${baselinePath}`);
  }
  const baseline = readBaselineFile();
  const summary = await cleanupWithBaseline(baseline);

  const db = await getDb();
  const remainingQa = {
    users: await db.collection("users").countDocuments({
      $or: [{ username: /^e2e[_-]/i }, { email: /@e2e\.test$/i }],
    }),
    articles: await db
      .collection("articles")
      .countDocuments({ title: /^\[E2E/i }),
    issues: await db
      .collection("issues")
      .countDocuments({ description: /^\[E2E/i }),
  };
  const extraUploads = (await listUploadFiles()).filter(
    (file) => !(baseline.uploads || []).includes(file),
  );

  fs.unlinkSync(baselinePath);
  await closeDb();

  return {
    baselineCounts: baseline.counts,
    finalCounts: summary.counts,
    removed: summary.removed,
    remainingQa,
    extraUploads,
  };
}
