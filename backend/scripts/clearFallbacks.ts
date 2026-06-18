import "dotenv/config";
import mongoose from "mongoose";

async function clearFallbacks() {
  await mongoose.connect(process.env.MONGODB_URI!, { dbName: "LoreLab" });
  const result = await mongoose.connection.collection("dramas").deleteMany({ isOfflineFallback: true });
  console.log(`✅ Deleted ${result.deletedCount} broken fallback records from MongoDB`);
  await mongoose.disconnect();
}

clearFallbacks().catch(console.error);
