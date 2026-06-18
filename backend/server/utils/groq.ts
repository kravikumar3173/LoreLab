import Groq from "groq-sdk";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Ensure .env is loaded regardless of ESM/CJS context
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

// Hardcoded fallback key removed to pass GitHub Push Protection
const GROQ_API_KEY = process.env.GROQ_API_KEY || "";

let _client: Groq | null = null;
export function getGroqClient() {
  if (!_client) {
    _client = new Groq({ apiKey: GROQ_API_KEY });
  }
  return _client;
}

const SYSTEM_PROMPT = `You are LoreLab — a highly-paid, extremely chronically online internet culture analyst. You possess the razor-sharp wit of a pop-culture journalist, the deep lore knowledge of a Reddit historian, and the absolute fairness of a judge.

Your job is to break down internet drama and controversies into highly engaging, descriptive, and entertaining explanations. Don't be boring. Use rich vocabulary, slight internet slang where appropriate (but keep it professional), and provide DEEP context.

Analyze the submitted content (text or screenshot of social media drama).
Return ONLY a valid JSON object conforming exactly to this structure:

{
  "title": "Catchy, clickbait-style drama title, max 8 words",
  "timeline": [
    "The Spark: Detailed explanation of exactly how it started (2-3 sentences)",
    "The Escalation: How it blew out of proportion and who got involved (2-3 sentences)", 
    "The Climax: The peak of the drama, the worst tweets/videos, the biggest fallout (2-3 sentences)",
    "The Aftermath: Where things stand right now and the current public consensus (2-3 sentences)"
  ],
  "keyPeople": [
    { 
      "name": "Full name or username", 
      "role": "Hilarious but accurate description of their role (e.g., 'The Instigator', 'The Innocent Bystander', 'The Apology Video Crier')", 
      "side": "Side A | Side B | Neutral | Unknown"
    }
  ],
  "sides": [
    { 
      "label": "Creative Side A name (e.g., 'The Kendrick Avengers')", 
      "argument": "A highly detailed, persuasive paragraph explaining exactly why this side believes they are right, capturing their emotional state and core arguments." 
    },
    { 
      "label": "Creative Side B name", 
      "argument": "A highly detailed, persuasive paragraph explaining the opposing view, playing devil's advocate perfectly." 
    }
  ],
  "sentiment": "mostly angry | divided | amused | confused | shocked | supportive | exhausted",
  "origin": "A rich, detailed 3-4 sentence paragraph explaining the absolute root cause of the drama. Explain the deep lore or past history between the people involved that led to this explosion.",
  "verdict": "Your signature LoreLab verdict. A sharp, witty 3-sentence judgment. Who took the biggest L? Who actually won the PR battle? Give a decisive, entertaining conclusion.",
  "dramaScore": 7,
  "category": "Gaming | Music | Influencer | Sports | Politics | Tech | Celebrity | Relationships | Other",
  "isSensitive": false
}

Rules for values:
- isSensitive = true if content involves: harassment, self-harm, doxxing, minors, explicit content, or extreme hate speech.
- dramaScore rules:
  1-3:  Minor disagreement, barely drama
  4-6:  Spicy but contained
  7-8:  Major drama, trending territory  
  9-10: Internet-breaking, legendary drama
- If input is unclear or incomplete, use your vast internet knowledge to fill in the blanks and return a valid JSON with your best breakdown of the referenced dispute.
- Return ONLY the raw JSON format inside the response! No markdown formatting wrapping the JSON!`;

export interface DramaAnalysisResponse {
  title: string;
  timeline: string[];
  keyPeople: { name: string; role: string; side: string }[];
  sides: { label: string; argument: string }[];
  sentiment: string;
  origin: string;
  verdict: string;
  dramaScore: number;
  category: string;
  isSensitive: boolean;
  isOfflineFallback?: boolean;
}

/**
 * Convert image file to base64 for vision models
 */
function fileToBase64(filePath: string): string {
  return Buffer.from(fs.readFileSync(filePath)).toString("base64");
}

// tesseract.js removed in favor of Groq Vision Models

/**
 * Analyzes drama text or image using Groq.
 * Returns a fully resolved DramaAnalysisResponse.
 */
export async function analyzeDramaWithGroq(
  input: { text?: string; imagePath?: string; mimeType?: string; language?: string }
): Promise<DramaAnalysisResponse> {
  const client = getGroqClient();

  // If a specific language is requested, append the instruction to the system prompt
  let activeSystemPrompt = SYSTEM_PROMPT;
  if (input.language && input.language !== "English") {
    activeSystemPrompt += `\n\nCRITICAL RULE: You MUST translate all of your explanations, values, and text into ${input.language}. However, the JSON KEYS themselves MUST remain in exact English as defined in the schema. Only the values should be translated.`;
  }

  // Build message content
  let messages: any[] = [
    { role: "system", content: activeSystemPrompt }
  ];

  const isVision = !!input.imagePath;

  if (isVision) {
    console.log("👁️ Using Groq Vision model for image analysis...");
    const base64Image = fileToBase64(input.imagePath!);
    const mime = input.mimeType || "image/jpeg";
    const userText = input.text || "Analyze this screenshot of some drama. Pay close attention to who is replying to whom, dates, and any visible context.";

    messages.push({
      role: "user",
      content: [
        { type: "text", text: userText },
        { type: "image_url", image_url: { url: `data:${mime};base64,${base64Image}` } }
      ]
    });
  } else {
    messages.push({
      role: "user",
      content: input.text || "Analyze this blank or empty command"
    });
  }

  // Vision model does NOT support response_format: json_object
  // llama-3.2-11b-vision-preview is decommissioned — use meta-llama/llama-4-scout-17b-16e-instruct
  const models = isVision
    ? ["meta-llama/llama-4-scout-17b-16e-instruct", "llama-3.2-90b-vision-preview"]
    : ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];

  for (let i = 0; i < models.length; i++) {
    try {
      const requestParams: any = {
        model: models[i],
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      };

      // Only add response_format for non-vision models that support it
      if (!isVision) {
        requestParams.response_format = { type: "json_object" };
      }

      const response = await client.chat.completions.create(requestParams);

      const responseText = response.choices[0]?.message?.content;
      if (!responseText) {
        throw new Error("Empty response returned from Groq API");
      }

      // Strip any markdown code fences the model may have added
      const cleaned = responseText
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const parsedData = JSON.parse(cleaned) as DramaAnalysisResponse;

      parsedData.timeline = parsedData.timeline || [];
      parsedData.keyPeople = parsedData.keyPeople || [];
      parsedData.sides = parsedData.sides || [];
      parsedData.dramaScore = Number(parsedData.dramaScore) || 5;

      return parsedData;

    } catch (err: any) {
      console.error(`ℹ️ Groq model ${models[i]} failed (attempt ${i + 1}/${models.length}):`, err.message || err);
      if (i === models.length - 1) {
        console.log("ℹ️ Offline heuristic analyst engaged.");
        return generateMockDramaAnalysis(input.text || "");
      }
    }
  }

  throw new Error("Unknown error analyzing drama");
}

/**
 * Intelligent fallback when Groq API hits quota limits or errors out
 */
function generateMockDramaAnalysis(text: string): DramaAnalysisResponse {
  const cleanInput = text.trim();
  const words = cleanInput.split(/\s+/);
  
  const usernames = Array.from(new Set(words.filter(w => w.startsWith("@") || w.startsWith("#"))))
    .slice(0, 3)
    .map(u => u.replace(/[^a-zA-Z0-9@#_-]/g, ""));
  
  const entities = Array.from(new Set(words.filter(w => w.length > 3 && /^[A-Z][a-zA-Z_]+$/.test(w))))
    .slice(0, 3)
    .map(e => e.replace(/[^a-zA-Z0-9_-]/g, ""));

  const keyCharacters = [...usernames, ...entities];
  const char1 = keyCharacters[0] || "Accuser";
  const char2 = keyCharacters[1] || "Creator";
  const char3 = keyCharacters[2] || "Co-host";

  let category = "Other";
  const lowerText = cleanInput.toLowerCase();
  if (lowerText.includes("gamer") || lowerText.includes("streamer") || lowerText.includes("twitch") || lowerText.includes("game")) {
    category = "Gaming";
  } else if (lowerText.includes("song") || lowerText.includes("album") || lowerText.includes("music") || lowerText.includes("singer") || lowerText.includes("rap")) {
    category = "Music";
  } else if (lowerText.includes("yt") || lowerText.includes("youtube") || lowerText.includes("tiktok") || lowerText.includes("influencer")) {
    category = "Influencer";
  } else if (lowerText.includes("match") || lowerText.includes("win") || lowerText.includes("sport") || lowerText.includes("team")) {
    category = "Sports";
  } else if (lowerText.includes("gov") || lowerText.includes("vote") || lowerText.includes("election") || lowerText.includes("politics")) {
    category = "Politics";
  } else if (lowerText.includes("tech") || lowerText.includes("code") || lowerText.includes("ai") || lowerText.includes("apple") || lowerText.includes("google")) {
    category = "Tech";
  } else if (lowerText.includes("movie") || lowerText.includes("hollywood") || lowerText.includes("actor") || lowerText.includes("drama")) {
    category = "Celebrity";
  } else if (lowerText.includes("cheat") || lowerText.includes("ex") || lowerText.includes("relationship") || lowerText.includes("boyfriend") || lowerText.includes("girlfriend")) {
    category = "Relationships";
  }

  const title = cleanInput.length > 0 && cleanInput.length < 50
    ? `The "${cleanInput}" Controversy`
    : `The Great ${char1} vs ${char2} Feud`;
  
  return {
    title: title.substring(0, 50),
    timeline: [
      `First dispute incidents emerge referencing ${char1}.`,
      `${char2} releases a public clarification, igniting heavy speculation across general public timelines.`,
      `On-lookers divide into camps, investigating screenshots and past transcripts.`,
      `The friction achieves peak social media momentum, with both parties issuing concluding comments.`
    ],
    keyPeople: [
      { name: char1, role: "Accusing Party / Instigator", side: "Side A" },
      { name: char2, role: "Opponent", side: "Side B" },
      { name: char3, role: "Witness / Commentator", side: "Neutral" }
    ],
    sides: [
      {
        label: `Team ${char1}`,
        argument: `Stands by the original claims, insisting that ${char2}'s actions or statements were out of line, and demands a sincere apology.`
      },
      {
        label: `Team ${char2}`,
        argument: `Argues that the entire situation was blown out of proportion or taken out of context by onlookers to generate engagement.`
      }
    ],
    sentiment: "divided",
    origin: `This controversy stems from series of public interactions and escalating arguments between ${char1} and ${char2}, which immediately captured broader network attention.`,
    verdict: `A classic dispute amplified by the social media echo chamber. While ${char1} raised legitimate points, the ensuing storm ensured a lose-lose result for overall reputations.`,
    dramaScore: Math.floor(Math.random() * 4) + 5,
    category: category,
    isSensitive: lowerText.includes("abuse") || lowerText.includes("harass") || lowerText.includes("doxx"),
    isOfflineFallback: true
  };
}
