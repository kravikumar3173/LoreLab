import mongoose from "mongoose";
import fs from "fs";
import path from "path";

let isConnectedToMongo = false;

export async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI || "";

  if (!MONGODB_URI) {
    console.warn("⚠️ No MONGODB_URI found in environment. Running with local JSON-file persistence fallback!");
    return false;
  }

  try {
    // Set a short timeout so we don't block the server startup indefinitely if Mongo is offline
    await mongoose.connect(MONGODB_URI, {
      dbName: "LoreLab",
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000
    });
    isConnectedToMongo = true;
    console.log("✅ Successfully connected to MongoDB database!");
    return true;
  } catch (error) {
    console.warn("⚠️ MONGODB: Fallback to local JSON-file persistence (auth failed or offline).");
    isConnectedToMongo = false;
    return false;
  }
}

export function getDbMode() {
  return isConnectedToMongo ? "mongodb" : "localfile";
}
