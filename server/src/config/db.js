import { logger } from "../utils/logger.js";
import mongoose from "mongoose";

const dbConnect = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.DB_NAME,
  });
  logger.info({ host: conn.connection.host }, "MongoDB connected");
};

export default dbConnect;
