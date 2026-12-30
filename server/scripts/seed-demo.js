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
import Setting from "../src/models/setting.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverDir = path.resolve(__dirname, "..");
const samplePdfPath = path.resolve(serverDir, "../client/public/CallForPaper.pdf");
const portraitDir = path.resolve(serverDir, "../client/public/editorial-board");

const DEMO_PASSWORD = "DemoPass1";
const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date();
const daysFromNow = (days) => new Date(now.getTime() + days * DAY_MS);
const daysAgo = (days) => new Date(now.getTime() - days * DAY_MS);

const hasCloudinaryConfig = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);

async function uploadDemoAsset(localPath, relativePublicId, resourceType = "raw") {
  const root = CLOUDINARY_ROOT_FOLDER || "JMS";
  const publicId = `${root}/${relativePublicId}`;

  if (hasCloudinaryConfig) {
    const result = await cloudinary.uploader.upload(localPath, {
      public_id: publicId,
      resource_type: resourceType,
      overwrite: true,
      invalidate: true,
    });
    return result.secure_url;
  }

  const localDirectory = path.join(serverDir, "uploads", "demo");
  fs.mkdirSync(localDirectory, { recursive: true });
  const ext = path.extname(localPath) || (resourceType === "raw" ? ".pdf" : ".jpg");
  const fileName = `${relativePublicId.replace(/\//g, "-")}${ext}`;
  fs.copyFileSync(localPath, path.join(localDirectory, fileName));
  return `uploads/demo/${fileName}`;
}

async function uploadDemoPdf(relativePublicId) {
  return uploadDemoAsset(samplePdfPath, relativePublicId, "raw");
}

async function upsertUser(spec) {
  const existing = await User.findOne({ email: spec.email });
  if (existing) {
    Object.assign(existing, {
      name: spec.name,
      username: spec.username,
      role: spec.role,
      organization: spec.organization || "",
      bio: spec.bio || "",
      expertise: spec.expertise || [],
      profileImage: spec.profileImage || existing.profileImage || "",
      isActive: true,
      isBanned: false,
      isVerified: true,
      socialLinks: spec.socialLinks || {},
      roleRequest: null,
    });
    return existing.save();
  }

  return User.create({
    name: spec.name,
    username: spec.username,
    email: spec.email,
    password: DEMO_PASSWORD,
    role: spec.role,
    organization: spec.organization || "",
    ORCID: "",
    bio: spec.bio || "",
    expertise: spec.expertise || [],
    profileImage: spec.profileImage || "",
    isActive: true,
    isBanned: false,
    isVerified: true,
    socialLinks: spec.socialLinks || {},
    roleRequest: null,
  });
}

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.DB_NAME,
  });

  // Ensure all model indexes (including unique indexes) build cleanly first.
  await Promise.all([
    User.init(),
    Article.init(),
    Issue.init(),
    Review.init(),
  ]);

  // Upload deterministic demo assets inside the configured Cloudinary root folder.
  const [manuscriptUrl, proofUrl, cfpUrl] = await Promise.all([
    uploadDemoPdf("demo/manuscript-sample"),
    uploadDemoPdf("demo/proof-sample"),
    uploadDemoPdf("cfp/call-for-paper-2026"),
  ]);

  const [adminPortrait, editor1Portrait, editor2Portrait, editor3Portrait] =
    await Promise.all([
      uploadDemoAsset(
        path.join(portraitDir, "editor-in-chief.jpg"),
        "demo/profiles/editor-in-chief",
        "image",
      ),
      uploadDemoAsset(
        path.join(portraitDir, "editor-farhana-yasmin.jpg"),
        "demo/profiles/editor-farhana-yasmin",
        "image",
      ),
      uploadDemoAsset(
        path.join(portraitDir, "editor-tanvir-hasan.jpg"),
        "demo/profiles/editor-tanvir-hasan",
        "image",
      ),
      uploadDemoAsset(
        path.join(portraitDir, "editor-nusrat-jahan.jpg"),
        "demo/profiles/editor-nusrat-jahan",
        "image",
      ),
    ]);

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
      profileImage: adminPortrait,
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
      profileImage: editor1Portrait,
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
      profileImage: editor2Portrait,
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
      profileImage: editor3Portrait,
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

  const users = {};
  for (const spec of userSpecs) {
    users[spec.key] = await upsertUser(spec);
  }

  // Journal settings + Call for Papers.
  const settingsData = {
    aiScore: 18,
    plagiarismScore: 12,
    formatting: {
      font: "Times New Roman",
      fontSize: 12,
      lineSpacing: 1.5,
      citationStyle: "APA 7th Edition",
    },
    contractInfo: {
      email: "editorial@jnu-journal.test",
      phone: "+880 91 000 0000",
    },
    heroSection: {
      title: "Advancing Research and Scholarly Excellence",
      description:
        "A peer-reviewed international journal publishing rigorous research across the sciences, social sciences, and humanities.",
    },
    socialLinks: {
      facebook: "https://www.facebook.com/",
      linkedin: "https://www.linkedin.com/",
    },
    callForPaperPdf: cfpUrl,
    callForPaperPdfs: [
      {
        path: cfpUrl,
        originalName: "Call for Papers 2026.pdf",
        uploadedAt: daysAgo(30),
      },
    ],
  };
  await Setting.findOneAndUpdate(
    {},
    { $set: settingsData },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  // Issues (unique by volume + number + year).
  const issueSpecs = [
    {
      key: "i1",
      volume: 4,
      number: 1,
      year: 2025,
      title: "Foundations of Evidence-Based Research and Practice",
      description:
        "Foundations of Evidence-Based Research and Practice across health, education, and social policy.",
      publishedDate: new Date("2025-06-30T00:00:00.000Z"),
    },
    {
      key: "i2",
      volume: 4,
      number: 2,
      year: 2025,
      title: "Research in Environmental Governance and Digital Transformation",
      description:
        "Research in Environmental Governance and Digital Transformation across South Asian contexts.",
      publishedDate: new Date("2025-12-20T00:00:00.000Z"),
    },
    {
      key: "i3",
      volume: 5,
      number: 1,
      year: 2026,
      title: "Special Issue on Public Health, Technology, and Sustainable Development",
      description:
        "Special Issue on Public Health, Technology, and Sustainable Development.",
      publishedDate: new Date("2026-06-15T00:00:00.000Z"),
    },
  ];

  const issues = {};
  for (const spec of issueSpecs) {
    issues[spec.key] = await Issue.findOneAndUpdate(
      { volume: spec.volume, number: spec.number, year: spec.year },
      {
        $set: {
          title: spec.title,
          description: spec.description,
          publishedDate: spec.publishedDate,
        },
        $setOnInsert: { articles: [] },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  const publishedMeta = (issueKey, publishedDate, doi) => ({
    status: "published",
    version: 2,
    issue: issues[issueKey]._id,
    publishedDate,
    doi,
    acceptedBy: users.editor2._id,
    acceptedAt: daysAgo(120),
    proofCopyFile: proofUrl,
  });

  const articleSpecs = [
    {
      title: "Explainable Machine Learning for Early Detection of Diabetic Retinopathy",
      owner: "author2",
      abstract:
        "This study develops an explainable machine learning framework for early diabetic retinopathy screening using retinal fundus images and clinically interpretable feature attribution.",
      keywords: ["Machine Learning", "Diabetic Retinopathy", "Explainable AI"],
      createdAt: daysAgo(420),
      ...publishedMeta("i1", new Date("2025-06-15T00:00:00.000Z"), "10.9999/jnu.2025.0101"),
      reviewers: [
        {
          reviewer: "reviewer2",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(390),
          reviewDeadline: daysAgo(360),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer2",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "The revision improves interpretability and evaluation.",
          commentsToEditor: "Suitable for publication.",
          editor: "editor2",
          createdAt: daysAgo(350),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(420) },
        { action: "review_submitted", comment: "Review submitted by Dr. Imran Hossain", date: daysAgo(350) },
        { action: "article_published", comment: "Published in Volume 4, Issue 1 (2025)", date: new Date("2025-06-15T00:00:00.000Z") },
      ],
    },
    {
      title: "Water Governance and Community Adaptation in the Brahmaputra Floodplain",
      owner: "author3",
      abstract:
        "Drawing on household surveys and participatory mapping, this article examines community adaptation strategies for flood risk in the Brahmaputra floodplain.",
      keywords: ["Water Governance", "Climate Adaptation", "Flood Risk"],
      createdAt: daysAgo(415),
      ...publishedMeta("i1", new Date("2025-06-18T00:00:00.000Z"), "10.9999/jnu.2025.0102"),
      reviewers: [
        {
          reviewer: "reviewer3",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(380),
          reviewDeadline: daysAgo(350),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer3",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "The empirical analysis is clear and well grounded.",
          commentsToEditor: "Recommend acceptance.",
          editor: "editor3",
          createdAt: daysAgo(340),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(415) },
        { action: "article_published", comment: "Published in Volume 4, Issue 1 (2025)", date: new Date("2025-06-18T00:00:00.000Z") },
      ],
    },
    {
      title: "Digital Financial Inclusion and Household Welfare: Evidence from Rural Bangladesh",
      owner: "author4",
      abstract:
        "Using panel survey data, this paper evaluates how mobile financial services and digital credit influence household consumption, resilience, and financial inclusion in rural Bangladesh.",
      keywords: ["Digital Finance", "Household Welfare", "Financial Inclusion"],
      createdAt: daysAgo(330),
      ...publishedMeta("i2", new Date("2025-12-05T00:00:00.000Z"), "10.9999/jnu.2025.0201"),
      reviewers: [
        {
          reviewer: "reviewer4",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(305),
          reviewDeadline: daysAgo(275),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer4",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "The revised identification strategy addresses earlier concerns.",
          commentsToEditor: "Accept for publication.",
          editor: "editor1",
          createdAt: daysAgo(270),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(330) },
        { action: "article_published", comment: "Published in Volume 4, Issue 2 (2025)", date: new Date("2025-12-05T00:00:00.000Z") },
      ],
    },
    {
      title: "Urban Green Spaces and Community Well-Being in Dhaka",
      owner: "author1",
      abstract:
        "This mixed-methods study investigates the relationship between access to urban green spaces, perceived well-being, and community participation in Dhaka.",
      keywords: ["Urban Green Space", "Well-Being", "Public Health"],
      createdAt: daysAgo(320),
      ...publishedMeta("i2", new Date("2025-12-10T00:00:00.000Z"), "10.9999/jnu.2025.0202"),
      reviewers: [
        {
          reviewer: "reviewer1",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(295),
          reviewDeadline: daysAgo(265),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer1",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "The paper makes a useful contribution to urban health research.",
          commentsToEditor: "Recommend acceptance.",
          editor: "editor1",
          createdAt: daysAgo(260),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(320) },
        { action: "article_published", comment: "Published in Volume 4, Issue 2 (2025)", date: new Date("2025-12-10T00:00:00.000Z") },
      ],
    },
    {
      title: "Climate-Resilient Health Systems in Coastal Bangladesh: Evidence from a Mixed-Methods Study",
      owner: "author1",
      abstract:
        "This mixed-methods study identifies how primary healthcare facilities in coastal Bangladesh adapt to cyclone and salinity risks and where resilience capacities remain uneven.",
      keywords: ["Climate Resilience", "Health Systems", "Coastal Bangladesh"],
      createdAt: daysAgo(220),
      ...publishedMeta("i3", new Date("2026-06-01T00:00:00.000Z"), "10.9999/jnu.2026.0101"),
      reviewers: [
        {
          reviewer: "reviewer1",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(200),
          reviewDeadline: daysAgo(170),
        },
        {
          reviewer: "reviewer3",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(195),
          reviewDeadline: daysAgo(165),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer1",
          version: 1,
          recommendation: "minor_revision",
          commentsToAuthor: "Please clarify sampling and add facility-level detail.",
          commentsToEditor: "Promising paper; minor revision appropriate.",
          editor: "editor1",
          createdAt: daysAgo(175),
        },
        {
          reviewer: "reviewer1",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "The revision resolves my concerns.",
          commentsToEditor: "Recommend acceptance.",
          editor: "editor1",
          createdAt: daysAgo(150),
        },
        {
          reviewer: "reviewer3",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "Clear and policy relevant.",
          commentsToEditor: "Accept.",
          editor: "editor1",
          createdAt: daysAgo(148),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(220) },
        { action: "article_published", comment: "Published in Volume 5, Issue 1 (2026)", date: new Date("2026-06-01T00:00:00.000Z") },
      ],
    },
    {
      title: "Rethinking Undergraduate Research Education in the Age of Generative AI",
      owner: "author2",
      abstract:
        "This article examines how undergraduate research mentorship and assessment practices can respond thoughtfully to the emergence of generative artificial intelligence tools.",
      keywords: ["Generative AI", "Undergraduate Research", "Higher Education"],
      createdAt: daysAgo(210),
      ...publishedMeta("i3", new Date("2026-06-05T00:00:00.000Z"), "10.9999/jnu.2026.0102"),
      reviewers: [
        {
          reviewer: "reviewer2",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(190),
          reviewDeadline: daysAgo(160),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer2",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "Balanced and constructive treatment of the topic.",
          commentsToEditor: "Accept.",
          editor: "editor2",
          createdAt: daysAgo(145),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(210) },
        { action: "article_published", comment: "Published in Volume 5, Issue 1 (2026)", date: new Date("2026-06-05T00:00:00.000Z") },
      ],
    },
    {
      title: "Women's Participation in STEM Higher Education: Barriers and Enabling Pathways",
      owner: "author3",
      abstract:
        "Drawing on interviews with students and faculty, this study documents institutional barriers and enabling pathways for women's participation in STEM higher education.",
      keywords: ["STEM Education", "Gender Equity", "Higher Education"],
      createdAt: daysAgo(205),
      ...publishedMeta("i3", new Date("2026-06-10T00:00:00.000Z"), "10.9999/jnu.2026.0103"),
      reviewers: [
        {
          reviewer: "reviewer4",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(185),
          reviewDeadline: daysAgo(155),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer4",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "Rich qualitative evidence and clear recommendations.",
          commentsToEditor: "Accept.",
          editor: "editor3",
          createdAt: daysAgo(140),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(205) },
        { action: "article_published", comment: "Published in Volume 5, Issue 1 (2026)", date: new Date("2026-06-10T00:00:00.000Z") },
      ],
    },
    {
      title: "Community-Based Participatory Research for Dengue Prevention",
      owner: "author4",
      abstract:
        "This manuscript reports a community-based participatory research initiative that mobilizes local volunteers for dengue vector control in a dense urban neighborhood.",
      keywords: ["Dengue Prevention", "Community Engagement", "Public Health"],
      createdAt: daysAgo(5),
      status: "submitted",
      version: 1,
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(5) },
      ],
    },
    {
      title: "Federated Learning for Privacy-Preserving Clinical Data Analysis",
      owner: "author2",
      abstract:
        "This paper evaluates a federated learning architecture for multi-hospital clinical prediction while preserving patient privacy and maintaining competitive model performance.",
      keywords: ["Federated Learning", "Clinical Data", "Privacy"],
      createdAt: daysAgo(14),
      status: "under_review",
      version: 1,
      reviewers: [
        {
          reviewer: "reviewer1",
          status: "accepted",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(2),
          invitationDeadline: daysFromNow(2),
          reviewDeadline: daysFromNow(7),
        },
        {
          reviewer: "reviewer2",
          status: "pending",
          invitationResponse: null,
          acceptedAt: null,
          invitationDeadline: daysFromNow(3),
          reviewDeadline: daysFromNow(10),
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(14) },
        { action: "Reviewers assigned", comment: "Two reviewers invited", date: daysAgo(3) },
      ],
    },
    {
      title: "Assessing Household Food Security After Seasonal Flooding",
      owner: "author3",
      abstract:
        "Using a post-flood household survey, this article assesses food security outcomes and the protective role of social assistance and diversified livelihoods.",
      keywords: ["Food Security", "Flooding", "Social Protection"],
      createdAt: daysAgo(40),
      status: "revision_required",
      version: 1,
      reviewers: [
        {
          reviewer: "reviewer3",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(35),
          invitationDeadline: daysAgo(34),
          reviewDeadline: daysAgo(20),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer3",
          version: 1,
          recommendation: "minor_revision",
          commentsToAuthor: "Please expand the sampling discussion and clarify the food security index.",
          commentsToEditor: "Minor revision needed before reconsideration.",
          editor: "editor3",
          createdAt: daysAgo(20),
        },
      ],
      editorCommentsToAuthor: [
        {
          comment:
            "Please expand the sampling discussion and clarify how the food security index was constructed.",
          revisionType: "minor_revision",
          date: daysAgo(18),
          editorId: users.editor3._id,
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(40) },
        { action: "review_submitted", comment: "Review submitted by Dr. Sharmin Sultana", date: daysAgo(20) },
        { action: "revision_requested", comment: "Minor revision requested", date: daysAgo(18) },
      ],
    },
    {
      title: "Renewable Energy Transition and Economic Growth in South Asia",
      owner: "author4",
      abstract:
        "This revised manuscript investigates the relationship between renewable energy adoption, investment, and economic growth using comparative panel data from South Asian economies.",
      keywords: ["Renewable Energy", "Economic Growth", "South Asia"],
      createdAt: daysAgo(55),
      status: "revised",
      version: 2,
      reviewers: [
        {
          reviewer: "reviewer4",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(50),
          invitationDeadline: daysAgo(49),
          reviewDeadline: daysAgo(30),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer4",
          version: 1,
          recommendation: "minor_revision",
          commentsToAuthor: "Strengthen the robustness checks and clarify the energy policy context.",
          commentsToEditor: "Promising paper; minor revision.",
          editor: "editor1",
          createdAt: daysAgo(31),
        },
      ],
      editorCommentsToAuthor: [
        {
          comment:
            "Please strengthen the robustness checks and clarify the policy implications for each country.",
          revisionType: "minor_revision",
          date: daysAgo(29),
          editorId: users.editor1._id,
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(55) },
        { action: "review_submitted", comment: "Review submitted by Dr. Rezaul Karim", date: daysAgo(31) },
        { action: "revision_requested", comment: "Minor revision requested", date: daysAgo(29) },
        { action: "Article revised and resubmitted", comment: "Version 2 uploaded by author", date: daysAgo(6) },
      ],
    },
    {
      title: "Sustainable Supply Chains in the Garment Sector of Bangladesh",
      owner: "author1",
      abstract:
        "This accepted manuscript analyzes environmental upgrading, labor practices, and supplier collaboration in Bangladesh's garment export supply chains.",
      keywords: ["Sustainable Supply Chain", "Garment Sector", "Environmental Upgrading"],
      createdAt: daysAgo(90),
      status: "accepted",
      version: 2,
      acceptedBy: users.editor2._id,
      acceptedAt: daysAgo(7),
      proofCopyFile: proofUrl,
      reviewers: [
        {
          reviewer: "reviewer1",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(85),
          invitationDeadline: daysAgo(84),
          reviewDeadline: daysAgo(65),
        },
        {
          reviewer: "reviewer2",
          status: "completed",
          invitationResponse: "accepted",
          acceptedAt: daysAgo(83),
          invitationDeadline: daysAgo(82),
          reviewDeadline: daysAgo(63),
        },
      ],
      reviews: [
        {
          reviewer: "reviewer1",
          version: 1,
          recommendation: "minor_revision",
          commentsToAuthor: "Clarify how supplier collaboration was measured.",
          commentsToEditor: "Minor revision.",
          editor: "editor2",
          createdAt: daysAgo(68),
        },
        {
          reviewer: "reviewer1",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "The revision satisfactorily clarifies the measurement approach.",
          commentsToEditor: "Recommend acceptance.",
          editor: "editor2",
          createdAt: daysAgo(20),
        },
        {
          reviewer: "reviewer2",
          version: 2,
          recommendation: "accept",
          commentsToAuthor: "Well-structured and policy relevant.",
          commentsToEditor: "Accept.",
          editor: "editor2",
          createdAt: daysAgo(18),
        },
      ],
      editorCommentsToAuthor: [
        {
          comment:
            "Please clarify how supplier collaboration and environmental upgrading were measured.",
          revisionType: "minor_revision",
          date: daysAgo(60),
          editorId: users.editor2._id,
        },
      ],
      history: [
        { action: "Article submitted", comment: "Initial submission by author", date: daysAgo(90) },
        { action: "review_submitted", comment: "Review submitted by Dr. Sabrina Ahmed", date: daysAgo(68) },
        { action: "revision_requested", comment: "Minor revision requested", date: daysAgo(60) },
        { action: "Article revised and resubmitted", comment: "Version 2 uploaded by author", date: daysAgo(30) },
        { action: "accepted", comment: "Accepted after second-round review", date: daysAgo(7) },
      ],
    },
  ];

  const seededArticles = {};
  const seededReviews = [];

  for (const spec of articleSpecs) {
    const owner = users[spec.owner];
    const authors = [
      {
        userId: owner._id,
        name: owner.name,
        affiliation: owner.organization || "Journal of Nazrul University",
        ORCID: "0000-0002-1825-0097",
        email: owner.email,
        isCorresponding: true,
      },
    ];

    if (spec.reviewers && spec.reviewers.length > 0 && spec.owner !== "author1") {
      // Add a co-author occasionally for realistic author metadata.
      const coAuthor = users.author1;
      authors.push({
        userId: coAuthor._id,
        name: coAuthor.name,
        affiliation: coAuthor.organization || "University of Dhaka",
        ORCID: "",
        email: coAuthor.email,
        isCorresponding: false,
      });
    }

    const assignedReviewers = (spec.reviewers || []).map((r) => ({
      userId: users[r.reviewer]._id,
      assignedBy: users.editor1._id,
      assignedAt: r.acceptedAt || daysAgo(4),
      status: r.status,
      invitationResponse: r.invitationResponse,
      respondedAt: r.acceptedAt || null,
      invitationDeadline: r.invitationDeadline || daysFromNow(2),
      reviewDeadline: r.reviewDeadline || daysFromNow(7),
    }));

    const articleFields = {
      title: spec.title,
      abstract: spec.abstract,
      keywords: spec.keywords,
      manuscriptFile: manuscriptUrl,
      proofCopyFile: spec.proofCopyFile || null,
      owner: { userId: owner._id },
      authors,
      version: spec.version || 1,
      status: spec.status,
      assignedReviewers,
      issue: spec.issue,
      publishedDate: spec.publishedDate,
      doi: spec.doi,
      acceptedBy: spec.acceptedBy || null,
      acceptedAt: spec.acceptedAt || null,
      editorCommentsToAuthor: spec.editorCommentsToAuthor || [],
      history: spec.history || [],
      createdAt: spec.createdAt || daysAgo(10),
      updatedAt: now,
      reviews: [],
    };

    const article = await Article.findOneAndUpdate(
      { title: spec.title },
      { $set: articleFields },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
    );
    seededArticles[spec.title] = article;

    const reviewIds = [];
    for (const reviewSpec of spec.reviews || []) {
      const review = await Review.findOneAndUpdate(
        {
          articleId: article._id,
          reviewerId: users[reviewSpec.reviewer]._id,
          version: reviewSpec.version,
        },
        {
          $set: {
            editorId: users[reviewSpec.editor || "editor1"]._id,
            commentsToEditor: reviewSpec.commentsToEditor || "",
            commentsToAuthor: reviewSpec.commentsToAuthor || "",
            recommendation: reviewSpec.recommendation,
            isCompleted: true,
            createdAt: reviewSpec.createdAt || daysAgo(20),
            updatedAt: reviewSpec.createdAt || daysAgo(20),
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
      );
      reviewIds.push(review._id);
      seededReviews.push({
        article: spec.title,
        reviewer: users[reviewSpec.reviewer].email,
        version: reviewSpec.version,
        recommendation: reviewSpec.recommendation,
      });
    }

    await Article.updateOne(
      { _id: article._id },
      { $set: { reviews: reviewIds } },
    );
  }

  // Set published article links on each issue deterministically.
  for (const spec of issueSpecs) {
    const issue = issues[spec.key];
    const articleIds = articleSpecs
      .map((a) => (a.issue === issue._id ? seededArticles[a.title]._id : null))
      .filter(Boolean);
    await Issue.updateOne(
      { _id: issue._id },
      { $set: { articles: articleIds } },
    );
  }

  // Ensure unique indexes still build cleanly after seeding.
  await Promise.all([
    User.syncIndexes(),
    Article.syncIndexes(),
    Issue.syncIndexes(),
    Review.syncIndexes(),
  ]);

  const db = mongoose.connection.db;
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
      Setting.countDocuments(),
    ]);

  console.log(
    JSON.stringify(
      {
        seeded: {
          users: userCount,
          articles: articleCount,
          issues: issueCount,
          reviews: reviewCount,
          settings: settingsCount,
        },
        duplicateIssueGroups: duplicateIssues[0]?.groups || 0,
        duplicateReviewGroups: duplicateReviews[0]?.groups || 0,
        demoPasswordHint: "DemoPass1",
        demoEmails: userSpecs.map((u) => `${u.role}:${u.email}`),
      },
      null,
      2,
    ),
  );

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("SEED_FAILED", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
