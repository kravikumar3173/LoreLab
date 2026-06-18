import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import helmet from "helmet";
import cron from "node-cron";
import { connectDB } from "./server/config/db";
import dramaRoutes from "./server/routes/dramaRoutes";
async function runServer() {
  const app = express();
  const PORT = 3000;

  // Trust proxy for rate limiting underneath reverse proxies (Cloud Run, nginx, etc.)
  app.set("trust proxy", 1);

  // 1. Establish database connection (or file fallback)
  await connectDB();

  // 2. Middlewares
  app.use(helmet({ crossOriginResourcePolicy: false })); // allow images to be served
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // 3. Serve uploaded files statically
  const publicUploadsDir = path.join(process.cwd(), "public", "uploads");
  app.use("/uploads", express.static(publicUploadsDir));

  // 3.5 Set up cron job to clean up uploads older than 24 hours
  cron.schedule("0 0 * * *", () => {
    console.log("🧹 Running daily cleanup of old uploaded screenshots...");
    if (fs.existsSync(publicUploadsDir)) {
      const files = fs.readdirSync(publicUploadsDir);
      const now = Date.now();
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;
      let deletedCount = 0;

      files.forEach((file) => {
        const filePath = path.join(publicUploadsDir, file);
        const stats = fs.statSync(filePath);
        if (now - stats.mtimeMs > ONE_DAY_MS) {
          fs.unlinkSync(filePath);
          deletedCount++;
        }
      });
      console.log(`✅ Cleanup complete. Removed ${deletedCount} old files.`);
    }
  });

  // 4. API Endpoints
  app.use("/api/drama", dramaRoutes);

  // Healthcheck endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "alive", message: "LoreLab API is up and running" });
  });

  // 5. Removed Vite Dev Middleware / Production Static Server

  // 6. Start listening
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`🔥 LoreLab Full-Stack Server Running!`);
    console.log(`👉 Address: http://0.0.0.0:${PORT}`);
    console.log(`===============================================`);
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(`\n❌ Port ${PORT} is already in use.`);
      console.error(`👉 Fix: Open a new terminal and run:`);
      console.error(`   npx kill-port ${PORT}`);
      console.error(`   Then run: npm run dev\n`);
    } else {
      console.error("❌ Server error:", err);
    }
    process.exit(1);
  });
}

runServer().catch((error) => {
  console.error("❌ Fatal error spinning up the Express server:", error);
  process.exit(1);
});
