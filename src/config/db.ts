import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI

  try {
    await mongoose.connect(uri!);
    console.log(`[db] connected`);
  } catch (err) {
    console.error("[db] connection failed", err);
    process.exit(1);
  }
};
