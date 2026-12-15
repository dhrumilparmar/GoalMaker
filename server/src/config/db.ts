import mongoose from "mongoose";

export async function connectDB(uri: string): Promise<void> {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured in environment variables.");
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
