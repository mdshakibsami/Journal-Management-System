import "dotenv/config";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cloudinary from "../src/cloudinary/cloudinary.config.js";
import { CLOUDINARY_ROOT_FOLDER } from "../src/cloudinary/cloudinary.middleware.js";
import { User } from "../src/models/user.model.js";
import { Article } from "../src/models/article.model.js";
import { Issue } from "../src/models/issue.model.js";
import { Review } from "../src/models/review.model.js";
import { ARTICLE_STATUS } from "../src/constants/articleStatus.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverDir = path.resolve(__dirname, "..");
const portraitDir = path.resolve(serverDir, "../client/public/editorial-board");
const ieeePdfDir =
  process.env.IEEE_PDF_DIR || "/tmp/opencode/ieee-pdfs";
const DEMO_EMAIL_DOMAIN = "@jnu-journal.test";
const PRESERVED_REAL_EMAIL = "jatilem515@miaak.com";
const DEMO_PASSWORD = "DemoPass1";
const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date();
const daysAgo = (days) => new Date(now.getTime() - days * DAY_MS);
const daysFromNow = (days) => new Date(now.getTime() + days * DAY_MS);
const addDays = (date, days) => new Date(date.getTime() + days * DAY_MS);

const hasCloudinaryConfig = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);
const rootFolder = CLOUDINARY_ROOT_FOLDER || "JMS";

function extractFullPublicIdFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  const marker = "/upload/";
  const index = url.indexOf(marker);
  if (index === -1) return null;
  let rest = url.slice(index + marker.length);
  rest = rest.split("?")[0].replace(/^v\d+\//, "");
  // Raw URLs include the asset extension in the public_id.
  return decodeURIComponent(rest);
}

async function uploadPortraitIfNeeded(localFile, relativePublicId) {
  if (!hasCloudinaryConfig) return "";
  const result = await cloudinary.uploader.upload(
    path.join(portraitDir, localFile),
    {
      public_id: `${rootFolder}/${relativePublicId}`,
      resource_type: "image",
      overwrite: true,
      invalidate: true,
    },
  );
  return result.secure_url;
}

async function ensureDemoUser(spec) {
  const existing = await User.findOne({ email: spec.email });
  if (existing) return existing;

  const profileImage = spec.portraitFile
    ? await uploadPortraitIfNeeded(
        spec.portraitFile,
        `demo/profiles/${path.parse(spec.portraitFile).name}`,
      )
    : "";

  return User.create({
    name: spec.name,
    username: spec.username,
    email: spec.email,
    password: DEMO_PASSWORD,
    role: spec.role,
    organization: spec.organization || "",
    bio: spec.bio || "",
    expertise: spec.expertise || [],
    profileImage,
    isActive: true,
    isBanned: false,
    isVerified: true,
    socialLinks: {},
    roleRequest: null,
  });
}

const userSpecs = [
  {
    key: "admin1",
    name: "Prof. Dr. A. K. M. Rahman",
    username: "demo_admin",
    email: "admin@jnu-journal.test",
    role: "admin",
    organization: "Jatiya Kabi Kazi Nazrul Islam University",
    bio: "Editor-in-Chief guiding the journal's editorial standards and peer-review process.",
    expertise: ["Editorial Management", "Scholarly Publishing"],
    portraitFile: "editor-in-chief.jpg",
  },
  {
    key: "admin2",
    name: "Dr. Farzana Noor",
    username: "demo_admin_2",
    email: "admin2@jnu-journal.test",
    role: "admin",
    organization: "Journal of Nazrul University",
    bio: "Managing editor for production, issues, and publication workflows.",
    expertise: ["Peer Review", "Publication Ethics"],
  },
  {
    key: "editor1",
    name: "Dr. Farhana Yasmin",
    username: "demo_editor_health",
    email: "editor.health@jnu-journal.test",
    role: "editor",
    organization: "University of Dhaka",
    bio: "Section editor for public health and life sciences research.",
    expertise: ["Public Health", "Epidemiology", "Health Systems"],
    portraitFile: "editor-farhana-yasmin.jpg",
  },
  {
    key: "editor2",
    name: "Dr. Md. Tanvir Hasan",
    username: "demo_editor_cs",
    email: "editor.cs@jnu-journal.test",
    role: "editor",
    organization: "Bangladesh University of Engineering and Technology",
    bio: "Section editor for computer science, engineering, and data-driven research.",
    expertise: ["Computer Science", "Machine Learning", "Data Ethics"],
    portraitFile: "editor-tanvir-hasan.jpg",
  },
  {
    key: "editor3",
    name: "Dr. Nusrat Jahan",
    username: "demo_editor_env",
    email: "editor.env@jnu-journal.test",
    role: "editor",
    organization: "University of Rajshahi",
    bio: "Section editor for environmental governance and sustainable development.",
    expertise: ["Environmental Science", "Climate Policy", "Sustainability"],
    portraitFile: "editor-nusrat-jahan.jpg",
  },
  {
    key: "reviewer1",
    name: "Dr. Sabrina Ahmed",
    username: "demo_reviewer_health",
    email: "reviewer.health@jnu-journal.test",
    role: "reviewer",
    organization: "University of Dhaka",
    bio: "Reviewer specializing in health systems and epidemiological methods.",
    expertise: ["Public Health", "Epidemiology", "Mixed Methods"],
  },
  {
    key: "reviewer2",
    name: "Dr. Imran Hossain",
    username: "demo_reviewer_cs",
    email: "reviewer.cs@jnu-journal.test",
    role: "reviewer",
    organization: "Bangladesh University of Engineering and Technology",
    bio: "Reviewer for machine learning, privacy, and applied computing.",
    expertise: ["Machine Learning", "Privacy", "Applied Computing"],
  },
  {
    key: "reviewer3",
    name: "Dr. Sharmin Sultana",
    username: "demo_reviewer_env",
    email: "reviewer.env@jnu-journal.test",
    role: "reviewer",
    organization: "University of Rajshahi",
    bio: "Reviewer in environmental science and climate adaptation.",
    expertise: ["Environmental Science", "Climate Adaptation"],
  },
  {
    key: "reviewer4",
    name: "Dr. Rezaul Karim",
    username: "demo_reviewer_econ",
    email: "reviewer.econ@jnu-journal.test",
    role: "reviewer",
    organization: "Jahangirnagar University",
    bio: "Reviewer for development economics and public policy.",
    expertise: ["Economics", "Public Policy", "Development Studies"],
  },
  {
    key: "author1",
    name: "Md. Arif Chowdhury",
    username: "demo_author_arif",
    email: "author.arif@jnu-journal.test",
    role: "author",
    organization: "University of Dhaka",
    bio: "Researcher in health systems and sustainable development.",
    expertise: ["Public Health", "Health Systems"],
  },
  {
    key: "author2",
    name: "Sumaiya Akter",
    username: "demo_author_sumaiya",
    email: "author.sumaiya@jnu-journal.test",
    role: "author",
    organization: "Bangladesh University of Engineering and Technology",
    bio: "Researcher in applied machine learning and digital health.",
    expertise: ["Machine Learning", "Digital Health"],
  },
  {
    key: "author3",
    name: "Tanzeela Rahman",
    username: "demo_author_tanzeela",
    email: "author.tanzeela@jnu-journal.test",
    role: "author",
    organization: "University of Rajshahi",
    bio: "Researcher in environmental governance and food security.",
    expertise: ["Environmental Science", "Food Security"],
  },
  {
    key: "author4",
    name: "Mehedi Hasan",
    username: "demo_author_mehedi",
    email: "author.mehedi@jnu-journal.test",
    role: "author",
    organization: "Jatiya Kabi Kazi Nazrul Islam University",
    bio: "Researcher in development economics and sustainable supply chains.",
    expertise: ["Economics", "Sustainable Development"],
  },
];

const subjects = [
  {
    title: "Explainable Machine Learning for Early Disease Detection",
    keywords: ["Explainable AI", "Early Detection", "Clinical Decision Support"],
  },
  {
    title: "Climate-Resilient Health Systems in Coastal Communities",
    keywords: ["Climate Resilience", "Health Systems", "Coastal Communities"],
  },
  {
    title: "Water Governance and Community Adaptation in Floodplains",
    keywords: ["Water Governance", "Flood Risk", "Community Adaptation"],
  },
  {
    title: "Digital Financial Inclusion and Household Welfare",
    keywords: ["Digital Finance", "Household Welfare", "Financial Inclusion"],
  },
  {
    title: "Sustainable Supply Chains in the Garment Sector",
    keywords: ["Sustainable Supply Chain", "Garment Industry", "Environmental Upgrading"],
  },
  {
    title: "Renewable Energy Transition and Regional Economic Growth",
    keywords: ["Renewable Energy", "Economic Growth", "Regional Development"],
  },
  {
    title: "Federated Learning for Privacy-Preserving Clinical Analytics",
    keywords: ["Federated Learning", "Privacy", "Clinical Analytics"],
  },
  {
    title: "Urban Green Spaces and Community Well-Being",
    keywords: ["Urban Green Space", "Well-Being", "Public Health"],
  },
  {
    title: "Generative Artificial Intelligence in Undergraduate Research Education",
    keywords: ["Generative AI", "Undergraduate Research", "Higher Education"],
  },
  {
    title: "Women's Participation in STEM Higher Education",
    keywords: ["STEM Education", "Gender Equity", "Higher Education"],
  },
  {
    title: "Community-Based Participatory Research for Vector-Borne Disease Control",
    keywords: ["Participatory Research", "Vector Control", "Public Health"],
  },
  {
    title: "Antimicrobial Resistance Surveillance in Tertiary Care Hospitals",
    keywords: ["Antimicrobial Resistance", "Surveillance", "Hospital Care"],
  },
  {
    title: "Low-Cost Sensor Networks for Urban Air Quality Monitoring",
    keywords: ["Air Quality", "Sensor Networks", "Urban Monitoring"],
  },
  {
    title: "Machine Learning Approaches to Groundwater Quality Prediction",
    keywords: ["Groundwater", "Machine Learning", "Water Quality"],
  },
  {
    title: "Social Media Use and Civic Participation Among Young Adults",
    keywords: ["Social Media", "Civic Participation", "Young Adults"],
  },
  {
    title: "Microfinance, Women's Empowerment, and Sustainable Livelihoods",
    keywords: ["Microfinance", "Women's Empowerment", "Sustainable Livelihoods"],
  },
  {
    title: "Blockchain-Enabled Transparency in Public Procurement",
    keywords: ["Blockchain", "Transparency", "Public Procurement"],
  },
  {
    title: "Teacher Professional Development and Student Learning Outcomes",
    keywords: ["Teacher Development", "Student Learning", "Education Policy"],
  },
  {
    title: "Mental Health Literacy Among University Students",
    keywords: ["Mental Health", "Health Literacy", "University Students"],
  },
  {
    title: "Traditional Ecological Knowledge and Biodiversity Conservation",
    keywords: ["Ecological Knowledge", "Biodiversity", "Conservation"],
  },
  {
    title: "Public Trust and Vaccine Acceptance in Urban Populations",
    keywords: ["Public Trust", "Vaccine Acceptance", "Urban Health"],
  },
  {
    title: "Small and Medium Enterprises in the Digital Economy",
    keywords: ["SMEs", "Digital Economy", "Entrepreneurship"],
  },
  {
    title: "Food Security and Social Protection After Seasonal Flooding",
    keywords: ["Food Security", "Social Protection", "Flood Recovery"],
  },
  {
    title: "Telemedicine Adoption in Rural Primary Healthcare",
    keywords: ["Telemedicine", "Primary Healthcare", "Rural Health"],
  },
  {
    title: "Responsible AI Governance in Public Sector Decision-Making",
    keywords: ["AI Governance", "Public Sector", "Responsible Innovation"],
  },
];

const qualifiers = [
  "A Mixed-Methods Study",
  "Evidence from a National Survey",
  "A Longitudinal Analysis",
  "A Systematic Review and Meta-Analysis",
];

const issueSpecs = [
  {
    key: "i1",
    volume: 3,
    number: 1,
    year: 2024,
    title: "Foundations of Evidence-Based Research and Practice",
    description:
      "Foundations of Evidence-Based Research and Practice across health, education, and social policy.",
    publishedDate: new Date("2024-06-30T00:00:00.000Z"),
  },
  {
    key: "i2",
    volume: 3,
    number: 2,
    year: 2024,
    title: "Emerging Voices in Science, Engineering, and Policy",
    description:
      "Emerging Voices in Science, Engineering, and Policy from interdisciplinary research.",
    publishedDate: new Date("2024-12-20T00:00:00.000Z"),
  },
  {
    key: "i3",
    volume: 4,
    number: 1,
    year: 2025,
    title: "Interdisciplinary Perspectives on Education, Economy, and Society",
    description:
      "Interdisciplinary Perspectives on Education, Economy, and Society.",
    publishedDate: new Date("2025-06-30T00:00:00.000Z"),
  },
  {
    key: "i4",
    volume: 4,
    number: 2,
    year: 2025,
    title: "Research in Environmental Governance and Digital Transformation",
    description:
      "Research in Environmental Governance and Digital Transformation across South Asian contexts.",
    publishedDate: new Date("2025-12-20T00:00:00.000Z"),
  },
  {
    key: "i5",
    volume: 5,
    number: 1,
    year: 2026,
    title: "Public Health, Technology, and Sustainable Development",
    description:
      "Public Health, Technology, and Sustainable Development in contemporary scholarship.",
    publishedDate: new Date("2026-06-15T00:00:00.000Z"),
  },
  {
    key: "i6",
    volume: 5,
    number: 2,
    year: 2026,
    title: "Advances in Digital Scholarship and Community Resilience",
    description:
      "Advances in Digital Scholarship and Community Resilience.",
    publishedDate: new Date("2026-12-15T00:00:00.000Z"),
  },
];

const statusCounts = {
  submitted: 12,
  editor_assigned: 8,
  under_review: 18,
  revision_required: 12,
  revised: 10,
  accepted: 10,
  rejected: 8,
  published: 22,
};

function buildStatusPool() {
  const pool = [];
  for (const [status, count] of Object.entries(statusCounts)) {
    for (let i = 0; i < count; i += 1) pool.push(status);
  }
  let seed = 20261230;
  for (let i = pool.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

async function cleanupOldDemoContent() {
  const demoUsers = await User.find({
    email: { $regex: `${DEMO_EMAIL_DOMAIN.replace(".", "\\.")}$` },
  }).select("_id");
  const demoUserIds = demoUsers.map((u) => u._id);
  const oldArticles = await Article.find({
    "owner.userId": { $in: demoUserIds },
  }).lean();
  const oldArticleIds = oldArticles.map((a) => a._id);
  const oldIssueIds = [
    ...new Set(
      oldArticles
        .map((a) => a.issue?.toString())
        .filter(Boolean)
        .map((id) => new mongoose.Types.ObjectId(id)),
    ),
  ];
  const seededIssueFilter = {
    $or: issueSpecs.map((spec) => ({
      volume: spec.volume,
      number: spec.number,
      year: spec.year,
    })),
  };

  const publicIdsToDelete = new Set();
  for (const article of oldArticles) {
    for (const url of [article.manuscriptFile, article.proofCopyFile]) {
      const publicId = extractFullPublicIdFromUrl(url);
      if (
        publicId &&
        publicId.startsWith(`${rootFolder}/demo/`) &&
        !publicId.startsWith(`${rootFolder}/demo/ieee/`) &&
        !publicId.startsWith(`${rootFolder}/demo/profiles/`)
      ) {
        publicIdsToDelete.add(publicId);
      }
    }
  }

  if (hasCloudinaryConfig) {
    const listed = await cloudinary.api.resources({
      type: "upload",
      resource_type: "raw",
      prefix: `${rootFolder}/demo/`,
      max_results: 500,
    });
    for (const resource of listed.resources || []) {
      const publicId = resource.public_id;
      if (
        publicId.startsWith(`${rootFolder}/demo/`) &&
        !publicId.startsWith(`${rootFolder}/demo/ieee/`) &&
        !publicId.startsWith(`${rootFolder}/demo/profiles/`)
      ) {
        publicIdsToDelete.add(publicId);
      }
    }
    for (const publicId of publicIdsToDelete) {
      await cloudinary.uploader
        .destroy(publicId, { resource_type: "raw", invalidate: true })
        .catch(() => {});
    }
  }

  const reviewDelete = await Review.deleteMany({
    articleId: { $in: oldArticleIds },
  });
  const articleDelete = await Article.deleteMany({
    _id: { $in: oldArticleIds },
  });
  const issueDelete = await Issue.deleteMany({
    $or: [{ _id: { $in: oldIssueIds } }, ...seededIssueFilter.$or],
  });

  return {
    removedArticles: articleDelete.deletedCount || 0,
    removedReviews: reviewDelete.deletedCount || 0,
    removedIssues: issueDelete.deletedCount || 0,
    removedCloudinaryAssets: publicIdsToDelete.size,
  };
}

async function getOrUploadIeeePdfs() {
  if (!hasCloudinaryConfig) {
    throw new Error("Cloudinary configuration is required to upload IEEE PDFs");
  }

  const localFiles = fs.existsSync(ieeePdfDir)
    ? fs
        .readdirSync(ieeePdfDir)
        .filter((name) => name.toLowerCase().endsWith(".pdf"))
        .sort()
    : [];
  const listed = await cloudinary.api.resources({
    type: "upload",
    resource_type: "raw",
    prefix: `${rootFolder}/demo/ieee/`,
    max_results: 100,
  });
  const existing = listed.resources || [];

  const urls = [];
  for (let i = 1; i <= 10; i += 1) {
    const number = String(i).padStart(2, "0");
    const localFile = localFiles[i - 1];
    const publicIdBase = `${rootFolder}/demo/ieee/ieee-paper-${number}`;
    if (localFile) {
      const result = await cloudinary.uploader.upload(
        path.join(ieeePdfDir, localFile),
        {
          public_id: publicIdBase,
          resource_type: "raw",
          overwrite: true,
          invalidate: true,
        },
      );
      urls.push(result.secure_url);
    } else {
      const match = existing.find(
        (r) =>
          r.public_id === `${publicIdBase}.pdf` ||
          r.public_id === publicIdBase,
      );
      if (!match) {
        throw new Error(
          `Missing IEEE PDF ${i}; place 10 PDFs in ${ieeePdfDir}`,
        );
      }
      urls.push(match.secure_url);
    }
  }
  return urls;
}

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.DB_NAME,
  });

  await Promise.all([
    User.init(),
    Article.init(),
    Issue.init(),
    Review.init(),
  ]);

  // Preserve existing users and settings; ensure the demo accounts exist.
  const users = {};
  for (const spec of userSpecs) {
    users[spec.key] = await ensureDemoUser(spec);
  }
  const preservedRealUser = await User.findOne({
    email: PRESERVED_REAL_EMAIL,
  }).lean();
  if (!preservedRealUser) {
    throw new Error(`Preserved real account ${PRESERVED_REAL_EMAIL} not found`);
  }

  const cleanup = await cleanupOldDemoContent();
  const ieeeUrls = await getOrUploadIeeePdfs();

  // Create 6 clean issues.
  const issues = {};
  for (const spec of issueSpecs) {
    issues[spec.key] = await Issue.create({
      volume: spec.volume,
      number: spec.number,
      year: spec.year,
      title: spec.title,
      description: spec.description,
      publishedDate: spec.publishedDate,
      articles: [],
    });
  }

  const statusPool = buildStatusPool();
  const createdArticles = [];
  const reviewDocs = [];
  let publishedCounter = 0;

  for (let index = 0; index < 100; index += 1) {
    const status = statusPool[index];
    const subject = subjects[index % subjects.length];
    const qualifier = qualifiers[Math.floor(index / subjects.length)];
    const title = `${subject.title}: ${qualifier}`;
    const owner = users[`author${(index % 4) + 1}`];
    const coAuthor = users[`author${((index + 1) % 4) + 1}`];
    const editorKey = `editor${(index % 3) + 1}`;
    const editor = users[editorKey];
    const manuscriptFile = ieeeUrls[index % ieeeUrls.length];
    const proofCopyFile =
      status === "accepted" || status === "published"
        ? ieeeUrls[(index + 5) % ieeeUrls.length]
        : null;

    let issue = null;
    if (status === "published") {
      issue = issues[issueSpecs[publishedCounter % issueSpecs.length].key];
      publishedCounter += 1;
    }

    const issuePublishedDate = issue?.publishedDate
      ? new Date(issue.publishedDate)
      : null;

    let createdAt;
    let updatedAt;
    if (status === "published") {
      createdAt = addDays(issuePublishedDate, -(75 + (index % 30)));
      updatedAt = new Date(issuePublishedDate);
    } else if (status === "accepted") {
      createdAt = daysAgo(60 + (index % 30));
      updatedAt = daysAgo(4 + (index % 7));
    } else if (status === "rejected") {
      createdAt = daysAgo(50 + (index % 30));
      updatedAt = daysAgo(6 + (index % 5));
    } else if (status === "revised") {
      createdAt = daysAgo(70 + (index % 25));
      updatedAt = daysAgo(2 + (index % 4));
    } else if (status === "revision_required") {
      createdAt = daysAgo(45 + (index % 20));
      updatedAt = daysAgo(5 + (index % 5));
    } else if (status === "under_review") {
      createdAt = daysAgo(25 + (index % 15));
      updatedAt = daysAgo(1 + (index % 3));
    } else if (status === "editor_assigned") {
      createdAt = daysAgo(10 + (index % 8));
      updatedAt = daysAgo(1 + (index % 2));
    } else {
      createdAt = daysAgo(1 + (index % 7));
      updatedAt = new Date(createdAt);
    }

    const authors = [
      {
        userId: owner._id,
        name: owner.name,
        affiliation: owner.organization || "Journal of Nazrul University",
        ORCID: `0000-0002-${String(1000 + (index % 9000))}-${String((index * 37) % 10000).padStart(4, "0")}`,
        email: owner.email,
        isCorresponding: true,
      },
    ];
    if (index % 2 === 1) {
      authors.push({
        userId: coAuthor._id,
        name: coAuthor.name,
        affiliation: coAuthor.organization || "Journal of Nazrul University",
        ORCID: "",
        email: coAuthor.email,
        isCorresponding: false,
      });
    }

    const assignedReviewers = [];
    const articleReviewSpecs = [];
    const editorCommentsToAuthor = [];
    const history = [
      {
        action: "Article submitted",
        comment: "Initial submission by author",
        date: createdAt,
      },
    ];

    const reviewerKeys = [
      `reviewer${(index % 4) + 1}`,
      `reviewer${((index + 1) % 4) + 1}`,
    ];
    const reviewDate = addDays(createdAt, 16 + (index % 4));
    const assignmentDate = addDays(createdAt, 2);
    const addAssignment = (reviewerKey, options = {}) => {
      const invitationResponse = options.invitationResponse ?? "accepted";
      const statusValue =
        options.status ??
        (invitationResponse === "accepted" ? "accepted" : "pending");
      assignedReviewers.push({
        userId: users[reviewerKey]._id,
        assignedBy: editor._id,
        assignedAt: assignmentDate,
        status: statusValue,
        invitationResponse,
        respondedAt:
          invitationResponse === "accepted" || invitationResponse === "rejected"
            ? addDays(assignmentDate, 1)
            : null,
        invitationDeadline: options.invitationDeadline || daysFromNow(3),
        reviewDeadline: options.reviewDeadline || daysFromNow(7),
      });
    };
    const addReview = (
      reviewerKey,
      version,
      recommendation,
      authorComment,
      editorComment,
    ) => {
      articleReviewSpecs.push({
        reviewerKey,
        version,
        recommendation,
        commentsToAuthor: authorComment,
        commentsToEditor: editorComment,
        editorKey,
        createdAt: reviewDate,
      });
    };

    if (status === "editor_assigned") {
      history.push({
        action: "Editor assigned",
        comment: `Assigned to ${editor.name} for editorial handling`,
        editorId: editor._id,
        date: addDays(createdAt, 1),
      });
    }

    if (status === "under_review") {
      const [r1, r2] = reviewerKeys;
      const mode = index % 4;
      addAssignment(r1, {
        status: mode === 0 || mode === 3 ? "completed" : "accepted",
        invitationResponse: "accepted",
        reviewDeadline: daysFromNow(5 + (index % 3)),
      });
      addAssignment(r2, {
        status: mode === 1 ? "pending" : "accepted",
        invitationResponse: mode === 1 ? null : "accepted",
        invitationDeadline: daysFromNow(2 + (index % 2)),
        reviewDeadline: daysFromNow(6 + (index % 3)),
      });
      history.push({
        action: "Reviewers assigned",
        comment: "Two reviewers invited to evaluate the manuscript",
        editorId: editor._id,
        date: assignmentDate,
      });
      if (mode === 0 || mode === 3) {
        addReview(
          r1,
          1,
          mode === 0 ? "minor_revision" : "accept",
          "The manuscript is well structured; please clarify the analytical framework and data limitations.",
          "Review completed; second reviewer is still evaluating the manuscript.",
        );
        history.push({
          action: "review_submitted",
          comment: `Review submitted by ${users[r1].name}`,
          date: reviewDate,
        });
      }
    }

    if (
      status === "revision_required" ||
      status === "revised" ||
      status === "accepted" ||
      status === "published"
    ) {
      const [r1, r2] = reviewerKeys;
      const version = status === "accepted" || status === "published" ? 2 : 1;
      if (status === "revision_required" || status === "revised") {
        addAssignment(r1, {
          status: "completed",
          invitationResponse: "accepted",
          reviewDeadline: daysAgo(8 + (index % 4)),
        });
        addAssignment(r2, {
          status: "completed",
          invitationResponse: "accepted",
          reviewDeadline: daysAgo(8 + (index % 4)),
        });
        addReview(
          r1,
          1,
          "minor_revision",
          "Please clarify the methodological choices and strengthen the discussion of limitations.",
          "Minor revision recommended.",
        );
        addReview(
          r2,
          1,
          "major_revision",
          "The contribution is relevant, but additional empirical detail and clearer framing are required.",
          "Major revision recommended.",
        );
        history.push({
          action: "Reviewers assigned",
          comment: "Two reviewers invited to evaluate the manuscript",
          editorId: editor._id,
          date: assignmentDate,
        });
        history.push({
          action: "review_submitted",
          comment: `Review submitted by ${users[r1].name}`,
          date: reviewDate,
        });
        history.push({
          action: "review_submitted",
          comment: `Review submitted by ${users[r2].name}`,
          date: addDays(reviewDate, 2),
        });
        history.push({
          action: "revision_requested",
          comment: "Minor revision requested after peer review.",
          editorId: editor._id,
          date: addDays(reviewDate, 5),
        });
        editorCommentsToAuthor.push({
          comment:
            "Please clarify the methodological choices, strengthen the limitations section, and address the reviewers' comments.",
          revisionType: "minor_revision",
          date: addDays(reviewDate, 5),
          editorId: editor._id,
        });
        if (status === "revised") {
          history.push({
            action: "Article revised and resubmitted",
            comment: "Version 2 uploaded by author",
            date: updatedAt,
          });
        }
      } else {
        addAssignment(r1, {
          status: "completed",
          invitationResponse: "accepted",
          invitationDeadline: addDays(assignmentDate, 2),
          reviewDeadline: addDays(reviewDate, 3),
        });
        addAssignment(r2, {
          status: "completed",
          invitationResponse: "accepted",
          invitationDeadline: addDays(assignmentDate, 2),
          reviewDeadline: addDays(reviewDate, 3),
        });
        addReview(
          r1,
          1,
          "minor_revision",
          "Please expand the methods and clarify the sample selection.",
          "Minor revision recommended in the first round.",
        );
        addReview(
          r1,
          2,
          "accept",
          "The revision addresses the concerns raised in the first round.",
          "Accept in the second round.",
        );
        addReview(
          r2,
          2,
          "accept",
          "The manuscript is now suitable for publication.",
          "Accept.",
        );
        history.push({
          action: "Reviewers assigned",
          comment: "Two reviewers invited to evaluate the manuscript",
          editorId: editor._id,
          date: assignmentDate,
        });
        history.push({
          action: "review_submitted",
          comment: `Review submitted by ${users[r1].name}`,
          date: reviewDate,
        });
        history.push({
          action: "revision_requested",
          comment: "Minor revision requested after peer review.",
          editorId: editor._id,
          date: addDays(reviewDate, 4),
        });
        history.push({
          action: "Article revised and resubmitted",
          comment: "Version 2 uploaded by author",
          date: addDays(reviewDate, 12),
        });
        history.push({
          action: "review_submitted",
          comment: `Review submitted by ${users[r1].name}`,
          date: addDays(reviewDate, 20),
        });
        history.push({
          action: "review_submitted",
          comment: `Review submitted by ${users[r2].name}`,
          date: addDays(reviewDate, 21),
        });
        editorCommentsToAuthor.push({
          comment:
            "Please expand the methods and clarify the sample selection before final consideration.",
          revisionType: "minor_revision",
          date: addDays(reviewDate, 4),
          editorId: editor._id,
        });
        history.push({
          action: "accepted",
          comment: "Accepted after second-round peer review",
          editorId: editor._id,
          date: updatedAt,
        });
        if (status === "published") {
          history.push({
            action: "article_published",
            comment: `Published in Volume ${issue.volume}, Issue ${issue.number} (${issue.year})`,
            date: updatedAt,
          });
        }
      }
    }

    if (status === "rejected") {
      const [r1, r2] = reviewerKeys;
      addAssignment(r1, {
        status: "completed",
        invitationResponse: "accepted",
        reviewDeadline: daysAgo(10 + (index % 4)),
      });
      addAssignment(r2, {
        status: "completed",
        invitationResponse: "accepted",
        reviewDeadline: daysAgo(10 + (index % 4)),
      });
      addReview(
        r1,
        1,
        "reject",
        "The manuscript lacks sufficient methodological detail and empirical support for the claims.",
        "Reject due to fundamental methodological concerns.",
      );
      addReview(
        r2,
        1,
        "reject",
        "The contribution is not sufficiently developed for the journal's readership.",
        "Reject.",
      );
      history.push({
        action: "Reviewers assigned",
        comment: "Two reviewers invited to evaluate the manuscript",
        editorId: editor._id,
        date: assignmentDate,
      });
      history.push({
        action: "review_submitted",
        comment: `Review submitted by ${users[r1].name}`,
        date: reviewDate,
      });
      history.push({
        action: "review_submitted",
        comment: `Review submitted by ${users[r2].name}`,
        date: addDays(reviewDate, 2),
      });
      history.push({
        action: "rejected",
        comment:
          "The manuscript was not selected for publication following peer review.",
        editorId: editor._id,
        date: updatedAt,
      });
    }

    const articleDoc = {
      title,
      abstract: `${subject.title}: ${qualifier.toLowerCase()}. This article investigates ${subject.title.toLowerCase()} using a rigorous research design, combining theoretical grounding, empirical analysis, and implications for policy and practice.`,
      keywords: subject.keywords,
      manuscriptFile,
      proofCopyFile,
      owner: { userId: owner._id },
      authors,
      version:
        status === "accepted" || status === "published" || status === "revised"
          ? 2
          : 1,
      status,
      assignedReviewers,
      issue: issue?._id || undefined,
      publishedDate: issue ? updatedAt : undefined,
      acceptedBy:
        status === "accepted" || status === "published" ? editor._id : null,
      acceptedAt:
        status === "accepted" || status === "published"
          ? status === "published"
            ? addDays(updatedAt, -15)
            : updatedAt
          : null,
      doi: status === "published" ? `10.9999/jnu.${issue.year}.${String(index + 1).padStart(4, "0")}` : undefined,
      editorCommentsToAuthor: status === "rejected" ? [] : editorCommentsToAuthor,
      history,
      reviews: [],
      createdAt,
      updatedAt,
    };

    const article = await Article.create(articleDoc);
    createdArticles.push({ article, statusKey: status, issueKey: issue ? issueSpecs[publishedCounter - 1]?.key : null });

    for (const reviewSpec of articleReviewSpecs) {
      reviewDocs.push({
        articleId: article._id,
        reviewerId: users[reviewSpec.reviewerKey]._id,
        editorId: users[reviewSpec.editorKey]._id,
        version: reviewSpec.version,
        recommendation: reviewSpec.recommendation,
        commentsToAuthor: reviewSpec.commentsToAuthor,
        commentsToEditor: reviewSpec.commentsToEditor,
        isCompleted: true,
        createdAt: reviewSpec.createdAt,
        updatedAt: reviewSpec.createdAt,
      });
    }
  }

  const insertedReviews = await Review.insertMany(reviewDocs, { ordered: true });
  const reviewsByArticle = new Map();
  for (const review of insertedReviews) {
    const key = review.articleId.toString();
    if (!reviewsByArticle.has(key)) reviewsByArticle.set(key, []);
    reviewsByArticle.get(key).push(review._id);
  }
  for (const { article } of createdArticles) {
    const ids = reviewsByArticle.get(article._id.toString()) || [];
    if (ids.length > 0) {
      await Article.updateOne(
        { _id: article._id },
        { $set: { reviews: ids } },
      );
    }
  }

  // Attach published articles to their issues.
  for (const spec of issueSpecs) {
    const issue = issues[spec.key];
    const articleIds = createdArticles
      .filter(
        (entry) =>
          entry.statusKey === "published" &&
          entry.article.issue?.toString() === issue._id.toString(),
      )
      .map((entry) => entry.article._id);
    await Issue.updateOne(
      { _id: issue._id },
      { $set: { articles: articleIds } },
    );
  }

  await Promise.all([
    User.syncIndexes(),
    Article.syncIndexes(),
    Issue.syncIndexes(),
    Review.syncIndexes(),
  ]);

  const db = mongoose.connection.db;
  const statusResults = await Article.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  const duplicateIssues = await db
    .collection("issues")
    .aggregate([
      {
        $group: {
          _id: { volume: "$volume", number: "$number", year: "$year" },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
      { $count: "groups" },
    ])
    .toArray();
  const duplicateReviews = await db
    .collection("reviews")
    .aggregate([
      {
        $group: {
          _id: {
            articleId: "$articleId",
            reviewerId: "$reviewerId",
            version: "$version",
          },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
      { $count: "groups" },
    ])
    .toArray();

  const [userCount, articleCount, issueCount, reviewCount, settingsCount] =
    await Promise.all([
      User.countDocuments(),
      Article.countDocuments(),
      Issue.countDocuments(),
      Review.countDocuments(),
      mongoose.connection.db.collection("settings").countDocuments(),
    ]);
  const realUserAfter = await User.findOne({
    email: PRESERVED_REAL_EMAIL,
  }).lean();

  console.log(
    JSON.stringify(
      {
        cleanup,
        seeded: {
          users: userCount,
          articles: articleCount,
          issues: issueCount,
          reviews: reviewCount,
          settings: settingsCount,
        },
        statuses: Object.fromEntries(statusResults.map((s) => [s._id, s.count])),
        duplicateIssueGroups: duplicateIssues[0]?.groups || 0,
        duplicateReviewGroups: duplicateReviews[0]?.groups || 0,
        ieeePdfAssets: ieeeUrls.length,
        preservedRealUser: {
          email: realUserAfter?.email,
          username: realUserAfter?.username,
          isVerified: realUserAfter?.isVerified,
        },
      },
      null,
      2,
    ),
  );

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("SEED_FAILED", error.stack || error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
