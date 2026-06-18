import { Request, Response } from "express";
import { DramaModel, IDrama } from "../models/Drama";
import { hashInput } from "../utils/hashInput";
import { detectSensitive } from "../utils/detectSensitive";
import { analyzeDramaWithGroq, getGroqClient } from "../utils/groq";
import { z } from "zod";
import path from "path";
import fs from "fs";

/**
 * Detects platform based on a pasted social media URL in the raw text
 */
function detectPlatformFromText(text: string): string {
  const url = text.toLowerCase();
  if (url.includes("twitter.com") || url.includes("x.com")) return "Twitter";
  if (url.includes("reddit.com")) return "Reddit";
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "YouTube";
  if (url.includes("discord")) return "Discord";
  return "Web";
}

/**
 * Controller to handle all drama analysis, history, and trending API calls
 */
export const dramaController = {
  analyze: async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate with Zod
      const analyzeSchema = z.object({
        text: z.string().max(5000, "That's too much drama. Trim it down a bit.").optional(),
        language: z.string().optional()
      });

      const parsedBody = analyzeSchema.safeParse(req.body);
      if (!parsedBody.success) {
        res.status(400).json({ error: parsedBody.error.errors[0].message });
        return;
      }

      const { text, language } = parsedBody.data;
      const file = req.file;

      if (!text && !file) {
        res.status(400).json({ error: "Paste some drama first 👀" });
        return;
      }

      let inputType: "text" | "image" = "text";
      let contentToHash = "";
      let imagePath = "";
      let mimeType = "";
      let imageUrl = "";

      if (file) {
        inputType = "image";
        // Grab path relative to execution
        imagePath = file.path;
        mimeType = file.mimetype;
        // Serve image from uploads folder
        imageUrl = `/uploads/${path.basename(file.path)}`;
        
        // Hash the file buffer to serve as cached lookup
        const fileBuffer = fs.readFileSync(imagePath);
        contentToHash = fileBuffer.toString("hex");
      } else {
        inputType = "text";
        contentToHash = text;
      }

      const sessionId = req.headers["x-session-id"] as string | undefined;

      // 1. Calculate base hash (Language independent)
      const baseHash = hashInput(contentToHash);

      // Append language to hash so different languages cache separately
      if (language) {
        contentToHash += `_LANG_${language}`;
      }

      // 2. Calculate final input hash
      const inputHash = hashInput(contentToHash);

      // 2. Check Cache (24-hour window) — skip if it was a failed offline fallback result
      const cachedDrama = await DramaModel.findOne({ inputHash });
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      if (cachedDrama && new Date(cachedDrama.createdAt) > oneDayAgo && !cachedDrama.isOfflineFallback) {
        // Increment search count and tie to session
        const updated = await DramaModel.recordSearch(cachedDrama.id, sessionId);
        res.status(200).json({
          ...(updated || cachedDrama),
          cached: true
        });
        return;
      }

      // 3. Platform auto-detection
      const platform = inputType === "image" ? "Screenshot" : detectPlatformFromText(text);

      // 4. Check if base (English) version exists for canonical enforcement
      let baseDrama: IDrama | null = null;
      if (baseHash !== inputHash) {
        baseDrama = await DramaModel.findOne({ baseHash });
      }

      // 5. Run Groq AI analysis
      const apiResult = await analyzeDramaWithGroq({
        text: text || "Analyze this drama screenshot",
        imagePath: imagePath || undefined,
        mimeType: mimeType || undefined,
        language: language || undefined
      });

      // 6. Final check over sensitivity flags
      const sensitiveLocal = text ? detectSensitive(text) : false;
      let isSensitive = apiResult.isSensitive || sensitiveLocal;
      let dramaScore = apiResult.dramaScore;
      let category = apiResult.category;

      // ENFORCE CANONICAL CONSISTENCY
      if (baseDrama) {
        dramaScore = baseDrama.dramaScore;
        category = baseDrama.category;
        isSensitive = baseDrama.isSensitive;
      }

      // 7. Persist to DB
      const savedDrama = await DramaModel.create({
        inputHash,
        baseHash,
        inputType,
        rawInput: text || "",
        imageUrl: imageUrl || undefined,
        platform,
        title: apiResult.title,
        timeline: apiResult.timeline,
        keyPeople: apiResult.keyPeople,
        sides: apiResult.sides,
        sentiment: apiResult.sentiment,
        origin: apiResult.origin,
        verdict: apiResult.verdict,
        dramaScore,
        category,
        isSensitive,
        isOfflineFallback: apiResult.isOfflineFallback || false,
        searchCount: 1,
        sessionIds: sessionId ? [sessionId] : [],
        createdAt: new Date()
      });

      res.status(201).json({
        ...savedDrama,
        cached: false
      });

    } catch (error: any) {
      console.error("Critical error in drama controller analyze:", error);
      res.status(500).json({ error: error.message || "The drama was too complex for us. Try again!" });
    }
  },

  // GET /api/drama/history
  getHistory: async (req: Request, res: Response): Promise<void> => {
    try {
      const sessionId = req.headers["x-session-id"] as string | undefined;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 12;
      const category = (req.query.category as string) || "All";

      if (!sessionId) {
        res.status(200).json({ dramas: [], page, limit, total: 0, hasMore: false });
        return;
      }

      const skip = (page - 1) * limit;
      const dramas = await DramaModel.find(
        { category, sessionId },
        { skip, limit, sort: { createdAt: -1 } }
      );

      const total = await DramaModel.countDocuments(category === "All" ? { sessionId } : { category, sessionId });

      res.status(200).json({
        dramas,
        page,
        limit,
        total,
        hasMore: total > page * limit
      });
    } catch (error) {
      console.error("Error fetching drama history:", error);
      res.status(500).json({ error: "Failed to load drama history." });
    }
  },

  // GET /api/drama/trending
  getTrending: async (req: Request, res: Response): Promise<void> => {
    try {
      // Find top 5 by searchCount, regardless of date, or sorted
      const dramas = await DramaModel.find(
        {},
        { limit: 5, sort: { searchCount: -1 } }
      );
      res.status(200).json(dramas);
    } catch (error) {
      console.error("Error loading trending dramas:", error);
      res.status(500).json({ error: "Failed to fetch trending dramas." });
    }
  },

  // GET /api/drama/related/:id
  getRelated: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const current = await DramaModel.findOne({ id });

      if (!current) {
        res.status(404).json({ error: "Drama not found" });
        return;
      }

      // Find 3 items with same category, excluding active ID
      const allCategory = await DramaModel.find(
        { category: current.category },
        { limit: 10, sort: { createdAt: -1 } }
      );

      const filtered = allCategory
        .filter(item => item.id !== id)
        .slice(0, 3);

      res.status(200).json(filtered);
    } catch (error) {
      console.error("Error fetching related dramas:", error);
      res.status(500).json({ error: "Failed to fetch related dramas." });
    }
  },

  // GET /api/drama/:id
  getOne: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const drama = await DramaModel.findOne({ id });

      if (!drama) {
        res.status(404).json({ error: "Drama not found" });
        return;
      }

      res.status(200).json(drama);
    } catch (error) {
      console.error("Error loading single drama:", error);
      res.status(500).json({ error: "Failed to locate drama." });
    }
  },

  // DELETE /api/drama/:id
  delete: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const sessionId = req.headers["x-session-id"] as string | undefined;
      
      if (!sessionId) {
        res.status(403).json({ error: "No session provided." });
        return;
      }

      const success = await DramaModel.removeSessionFromDrama(id, sessionId);

      if (!success) {
        res.status(404).json({ error: "Drama not found or already deleted." });
        return;
      }

      res.status(200).json({ success: true, message: "Drama deleted successfully." });
    } catch (error) {
      console.error("Error deleting drama:", error);
      res.status(500).json({ error: "Failed to remove drama." });
    }
  },

  // DELETE /api/drama
  deleteAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const sessionId = req.headers["x-session-id"] as string | undefined;
      if (!sessionId) {
        res.status(403).json({ error: "No session provided." });
        return;
      }
      
      await DramaModel.clearAllForSession(sessionId);
      res.status(200).json({ success: true, message: "All history cleared." });
    } catch (error) {
      console.error("Error clearing drama history:", error);
      res.status(500).json({ error: "Failed to clear history." });
    }
  },

  // POST /api/drama/audio-summary
  getAudioSummary: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, language } = req.body;
      const drama = await DramaModel.findOne({ id });
      if (!drama) {
        res.status(404).json({ error: "Drama not found" });
        return;
      }
      
      const client = getGroqClient();
      const targetLang = language || "English";
      const systemPrompt = `You are an expert pop-culture and internet drama analyst. Your job is to create an EXTREMELY long, highly detailed, immersive, and comprehensive spoken deep-dive of the following drama.
      Act like a professional podcast host doing a massive, full-length episode breakdown of the situation for someone completely out of the loop. 
      You MUST provide a deeply nuanced chronological narrative. Go into excruciating detail. Do not skip over any nuances, tangents, or background lore. 
      Clearly explain WHO everyone is, WHAT exactly kicked off the drama, HOW it escalated step-by-step, and WHY the internet is reacting the way it is.
      Explain the underlying context, historical background, and translate any complex internet slang into clear, jargon-free terms. 
      Keep the tone engaging, conversational, and incredibly thorough. The script MUST be very long, resulting in about 5 to 8 minutes of spoken audio (roughly 30 to 50 sentences). Do not provide a brief summary.
      Target language: ${targetLang}. Return ONLY the raw spoken script, no quotes, no markdown, no stage directions—just the exact words you would speak out loud.`;
      
      const content = `Title: ${drama.title || "Unknown"}
Origin: ${drama.origin || "Unknown"}
Sides: ${(drama.sides || []).map(s => s.label + " (" + s.argument + ")").join(" vs ")}
Timeline of Events:
${(drama.timeline || []).map(t => "- " + t).join("\n")}
Key People: ${(drama.keyPeople || []).map(p => p.name + " (" + p.role + ")").join(", ")}
Verdict: ${drama.verdict || "No clear verdict"}`;
      
      const response = await client.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content }
        ],
        temperature: 0.7,
        max_tokens: 3000,
      });

      const summary = response.choices[0]?.message?.content?.trim() || "";
      res.status(200).json({ summary });
    } catch (error) {
      console.error("Audio summary error", error);
      res.status(500).json({ error: "Failed to generate audio summary." });
    }
  }
};
