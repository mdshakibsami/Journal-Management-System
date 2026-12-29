import { logger } from "../utils/logger.js";
import cron from "node-cron";
import { Article } from "../models/article.model.js";
import sendingGeneralEmail from "../utils/sendingGeneralEmail.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const sendInvitationReminders = async (now) => {
  const articles = await Article.find({
    assignedReviewers: {
      $elemMatch: {
        invitationResponse: null,
        invitationDeadline: {
          $gte: now,
          $lte: new Date(now.getTime() + DAY_MS),
        },
      },
    },
  }).populate("assignedReviewers.userId", "name email");

  for (const article of articles) {
    for (const assignment of article.assignedReviewers) {
      const reviewer = assignment.userId;
      const deadline = assignment.invitationDeadline;
      if (
        assignment.invitationResponse !== null ||
        !reviewer?.email ||
        !deadline ||
        deadline < now ||
        deadline > new Date(now.getTime() + DAY_MS)
      ) {
        continue;
      }

      await sendingGeneralEmail({
        email: reviewer.email,
        subject: "Reminder: Review Invitation Pending",
        htmlContent: `
          <p>Dear ${reviewer.name},</p>
          <p>You have <strong>1 day left</strong> to accept or reject the review invitation for "${article.title}".</p>
        `,
      });
    }
  }
};

const sendReviewDeadlineReminders = async (now) => {
  const articles = await Article.find({
    assignedReviewers: {
      $elemMatch: {
        invitationResponse: "accepted",
        status: { $ne: "completed" },
        reviewDeadline: {
          $gte: now,
          $lte: new Date(now.getTime() + 3 * DAY_MS),
        },
      },
    },
  }).populate("assignedReviewers.userId", "name email");

  for (const article of articles) {
    for (const assignment of article.assignedReviewers) {
      const reviewer = assignment.userId;
      const deadline = assignment.reviewDeadline;
      if (
        assignment.invitationResponse !== "accepted" ||
        assignment.status === "completed" ||
        !reviewer?.email ||
        !deadline ||
        deadline < now ||
        deadline > new Date(now.getTime() + 3 * DAY_MS)
      ) {
        continue;
      }

      await sendingGeneralEmail({
        email: reviewer.email,
        subject: "Reminder: Review Deadline Approaching",
        htmlContent: `
          <p>Dear ${reviewer.name},</p>
          <p>You have <strong>3 days left</strong> to submit your review for "${article.title}".</p>
        `,
      });
    }
  }
};

export const reviewReminderCron = () => {
  return cron.schedule("0 9 * * *", async () => {
    const now = new Date();
    try {
      await sendInvitationReminders(now);
      await sendReviewDeadlineReminders(now);
    } catch (error) {
      logger.error({ err: error }, "Review reminder job failed");
    }
  });
};
