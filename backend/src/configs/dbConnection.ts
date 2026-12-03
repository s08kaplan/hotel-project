
import mongoose from "mongoose";

export const dbConnection = async (): Promise<void> => {
  const uri = process.env.MONGODB;
  if (!uri) {
    throw new Error("MONGODB environment variable is not defined");
  }

  try {
    await mongoose.connect(uri);
    console.log("* DB Connected *");
  } catch (err) {
    console.error("* DB Not Connected *", err);
  }
};

export { mongoose };