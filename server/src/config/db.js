import mongoose from "mongoose";

const dbConnect = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.DB_NAME,
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

export default dbConnect;
