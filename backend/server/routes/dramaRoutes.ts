import { Router } from "express";
import { dramaController } from "../controllers/dramaController";
import { upload } from "../middleware/upload";
import rateLimit from "express-rate-limit";

const router = Router();

const analyzeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: { error: "Too many requests from this IP, please try again after 15 minutes." }
});

// POST /api/drama/analyze - analyze text or upload screenshots
router.post(
  "/analyze",
  analyzeLimiter,
  upload.single("image"),
  dramaController.analyze
);

// GET /api/drama/history - paginated list (supports category sorting, limit, page)
router.get("/history", dramaController.getHistory);

// POST /api/drama/audio-summary - dynamically generate jargon-free spoken summary
router.post("/audio-summary", dramaController.getAudioSummary);

// GET /api/drama/trending - top 5 by searchCount
router.get("/trending", dramaController.getTrending);

// GET /api/drama/related/:id - 3 related dramas
router.get("/related/:id", dramaController.getRelated);

// GET /api/drama/:id - view specific drama
router.get("/:id", dramaController.getOne);

// DELETE /api/drama - clear all history
router.delete("/", dramaController.deleteAll);

// DELETE /api/drama/:id - delete a single analysis
router.delete("/:id", dramaController.delete);

export default router;
