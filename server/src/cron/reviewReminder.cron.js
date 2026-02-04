import cron from "node-cron";
import { Review } from "../models/review.model.js";
import sendingGeneralEmail from "../utils/sendingGeneralEmail.js";

export const reviewReminderCron = () => {
  cron.schedule("0 9 * * *", async () => {
  // cron.schedule("* * * * *", async () => {
    const now = new Date();
    console.log("Cron job runed again")

    // ---- 1 day left to accept invitation ----
    const invitationReminders = await Review.find({
      invitationStatus: "pending",
      invitationDeadline: {
        $gte: now,
        $lte: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      },
    }).populate("reviewerId");

    for (const review of invitationReminders) {
      await sendingGeneralEmail({
        email: review.reviewerId.email,
        subject: "Reminder: Review Invitation Pending",
        htmlContent: `
          <p>Dear ${review.reviewerId.name},</p>
          <p>You have <strong>1 day left</strong> to accept or reject the review invitation.</p>
        `,
      });
    }

    // ---- 3 days left to submit review ----
    const reviewReminders = await Review.find({
      invitationStatus: "accepted",
      isCompleted: false,
      reviewDeadline: {
        $gte: now,
        $lte: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      },
    }).populate("reviewerId");

    for (const review of reviewReminders) {
      await sendingGeneralEmail({
        email: review.reviewerId.email,
        subject: "Reminder: Review Deadline Approaching",
        htmlContent: `
          <p>Dear ${review.reviewerId.name},</p>
          <p>You have <strong>3 days left</strong> to submit your review.</p>
        `,
      });
    }
  });
};
