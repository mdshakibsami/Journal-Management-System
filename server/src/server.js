import "dotenv/config";
import app from "./app.js";
import dbConnect from "./config/db.js";
import { reviewReminderCron } from "./cron/reviewReminder.cron.js";
import { logger } from "./utils/logger.js";

const PORT = process.env.PORT || 3000;

dbConnect()
  .then(() => {
    app.listen(PORT, () => {
      logger.info({ port: PORT }, "Server running");
    });

    if (process.env.ENABLE_REVIEW_REMINDERS === "true") {
      reviewReminderCron();
    }
  })
  .catch((err) => {
    logger.fatal({ err }, "Startup failed");
    process.exit(1);
  });
