import mongoose, { Schema, Document } from "mongoose";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { getDbMode } from "../config/db";

// Interface representing the Drama model schema
export interface IDrama {
  id: string;
  inputHash: string;
  baseHash?: string;
  inputType: "text" | "image";
  rawInput: string;
  imageUrl?: string;
  platform: string;
  title: string;
  timeline: string[];
  keyPeople: Array<{
    name: string;
    role: string;
    side: string;
  }>;
  sides: Array<{
    label: string;
    argument: string;
  }>;
  sentiment: string;
  origin: string;
  verdict: string;
  dramaScore: number;
  category: string;
  isSensitive: boolean;
  searchCount: number;
  createdAt: Date;
  isOfflineFallback?: boolean;
  sessionIds: string[]; // Track which browsers have this in history
}

// 1. Mongoose schema for when MongoDB is active
const DramaSchema: Schema = new Schema({
  id: { type: String, default: uuidv4, unique: true },
  inputHash: { type: String, index: true },
  baseHash: { type: String, index: true },
  inputType: { type: String, enum: ["text", "image"], required: true },
  rawInput: { type: String, maxlength: 5000 },
  imageUrl: { type: String },
  platform: { type: String },
  title: { type: String },
  timeline: [String],
  keyPeople: [{
    name: String,
    role: String,
    side: String
  }],
  sides: [{
    label: String,
    argument: String
  }],
  sentiment: { type: String },
  origin: { type: String },
  verdict: { type: String },
  dramaScore: { type: Number, min: 1, max: 10 },
  category: { type: String },
  isSensitive: { type: Boolean, default: false },
  isOfflineFallback: { type: Boolean, default: false },
  searchCount: { type: Number, default: 1 },
  sessionIds: { type: [String], index: true, default: [] },
  createdAt: { type: Date, default: Date.now }
}, {
  id: false // Disable the virtual id getter to prevent collision with our physical uuid field
});

const MongoDramaModel = mongoose.model<IDrama & Document>("Drama", DramaSchema);

// 2. Local File Database Engine for seamless fallback
const LOCAL_DB_PATH = path.join(process.cwd(), "data", "dramas.json");

// Helper to ensure the local JSON file exists
function ensureLocalDbFile() {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify([], null, 2), "utf8");
  }
}

function readLocalDb(): IDrama[] {
  ensureLocalDbFile();
  try {
    const dataString = fs.readFileSync(LOCAL_DB_PATH, "utf8");
    const list = JSON.parse(dataString);
    // Convert date strings back to Date objects
    return list.map((item: any) => ({
      ...item,
      sessionIds: item.sessionIds || [], // fallback for older data
      createdAt: new Date(item.createdAt)
    }));
  } catch (err) {
    console.error("Error reading local JSON db", err);
    return [];
  }
}

function writeLocalDb(data: IDrama[]) {
  ensureLocalDbFile();
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to local JSON db", err);
  }
}

// 3. Unified DramaModel API that handles both modes
export const DramaModel = {
  async find(
    filter: { category?: string; sessionId?: string } = {},
    options: { skip?: number; limit?: number; sort?: any } = {}
  ): Promise<IDrama[]> {
    if (getDbMode() === "mongodb") {
      let query = MongoDramaModel.find();
      if (filter.category && filter.category !== "All") {
        query = query.where("category", filter.category);
      }
      if (filter.sessionId) {
        query = query.where("sessionIds", filter.sessionId);
      }
      if (options.sort) {
        query = query.sort(options.sort);
      } else {
        query = query.sort({ createdAt: -1 });
      }
      if (options.skip !== undefined) query = query.skip(options.skip);
      if (options.limit !== undefined) query = query.limit(options.limit);
      return (await query.exec()).map(d => d.toObject() as IDrama);
    } else {
      let data = readLocalDb();
      if (filter.category && filter.category !== "All") {
        data = data.filter(item => item.category === filter.category);
      }
      if (filter.sessionId) {
        data = data.filter(item => item.sessionIds && item.sessionIds.includes(filter.sessionId!));
      }
      // default sorting newest first or by query
      if (options.sort && options.sort.searchCount) {
        data.sort((a, b) => b.searchCount - a.searchCount);
      } else {
        data.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      const skip = options.skip || 0;
      const limit = options.limit || data.length;
      return data.slice(skip, skip + limit);
    }
  },

  async findOne(filter: { inputHash?: string; id?: string; baseHash?: string }): Promise<IDrama | null> {
    if (getDbMode() === "mongodb") {
      const mongoFilter: any = {};
      if (filter.inputHash) {
        mongoFilter.inputHash = filter.inputHash;
      }
      if (filter.baseHash) {
        mongoFilter.baseHash = filter.baseHash;
      }
      if (filter.id) {
        mongoFilter.id = filter.id;
      }
      let doc = await MongoDramaModel.findOne(mongoFilter).exec();
      if (!doc && filter.id) {
        // Fallback: raw MongoDB collection query bypassing Mongoose query/id casting
        const rawDoc = await MongoDramaModel.collection.findOne({ id: filter.id });
        if (rawDoc) {
          const { _id, ...rest } = rawDoc as any;
          return { ...rest, sessionIds: rawDoc.sessionIds || [] } as IDrama;
        }
      }
      return doc ? (doc.toObject() as IDrama) : null;
    } else {
      const data = readLocalDb();
      const match = data.find(item => {
        if (filter.inputHash && item.inputHash === filter.inputHash) return true;
        if (filter.baseHash && item.baseHash === filter.baseHash) return true;
        if (filter.id && item.id === filter.id) return true;
        return false;
      });
      return match || null;
    }
  },

  async create(dramaData: Partial<IDrama>): Promise<IDrama> {
    const fullData: IDrama = {
      id: dramaData.id || uuidv4(),
      inputHash: dramaData.inputHash || "",
      baseHash: dramaData.baseHash || "",
      inputType: dramaData.inputType || "text",
      rawInput: dramaData.rawInput || "",
      imageUrl: dramaData.imageUrl || "",
      platform: dramaData.platform || "Web",
      title: dramaData.title || "Untitled Drama",
      timeline: dramaData.timeline || [],
      keyPeople: dramaData.keyPeople || [],
      sides: dramaData.sides || [],
      sentiment: dramaData.sentiment || "confused",
      origin: dramaData.origin || "",
      verdict: dramaData.verdict || "",
      dramaScore: dramaData.dramaScore || 5,
      category: dramaData.category || "Other",
      isSensitive: dramaData.isSensitive || false,
      isOfflineFallback: dramaData.isOfflineFallback || false,
      searchCount: dramaData.searchCount || 1,
      sessionIds: dramaData.sessionIds || [],
      createdAt: dramaData.createdAt || new Date()
    };

    if (getDbMode() === "mongodb") {
      const doc = await MongoDramaModel.create(fullData);
      return doc.toObject() as IDrama;
    } else {
      const data = readLocalDb();
      data.push(fullData);
      writeLocalDb(data);
      return fullData;
    }
  },

  async recordSearch(id: string, sessionId?: string): Promise<IDrama | null> {
    if (getDbMode() === "mongodb") {
      let doc = await MongoDramaModel.findOne({ id }).exec();
      if (!doc) return null;
      
      doc.searchCount += 1;
      if (sessionId && !doc.sessionIds.includes(sessionId)) {
        doc.sessionIds.push(sessionId);
      }
      await doc.save();
      return doc.toObject() as IDrama;
    } else {
      const data = readLocalDb();
      const index = data.findIndex(item => item.id === id);
      if (index !== -1) {
        data[index].searchCount = (data[index].searchCount || 1) + 1;
        if (sessionId && !data[index].sessionIds.includes(sessionId)) {
          data[index].sessionIds.push(sessionId);
        }
        writeLocalDb(data);
        return data[index];
      }
      return null;
    }
  },

  async removeSessionFromDrama(id: string, sessionId: string): Promise<boolean> {
    if (getDbMode() === "mongodb") {
      const doc = await MongoDramaModel.findOne({ id }).exec();
      if (!doc) return false;
      
      doc.sessionIds = doc.sessionIds.filter(sid => sid !== sessionId);
      if (doc.sessionIds.length === 0) {
        await MongoDramaModel.deleteOne({ id }).exec();
      } else {
        await doc.save();
      }
      return true;
    } else {
      const data = readLocalDb();
      const index = data.findIndex(item => item.id === id);
      if (index !== -1) {
        data[index].sessionIds = data[index].sessionIds.filter((sid: string) => sid !== sessionId);
        if (data[index].sessionIds.length === 0) {
          data.splice(index, 1);
        }
        writeLocalDb(data);
        return true;
      }
      return false;
    }
  },

  async clearAllForSession(sessionId: string): Promise<boolean> {
    if (getDbMode() === "mongodb") {
      // 1. Remove sessionId from all arrays
      await MongoDramaModel.updateMany(
        { sessionIds: sessionId },
        { $pull: { sessionIds: sessionId } }
      ).exec();
      // 2. Delete any docs that now have an empty array
      await MongoDramaModel.deleteMany({ sessionIds: { $size: 0 } }).exec();
    } else {
      let data = readLocalDb();
      data.forEach(item => {
        item.sessionIds = (item.sessionIds || []).filter(sid => sid !== sessionId);
      });
      // Filter out empty arrays
      data = data.filter(item => item.sessionIds.length > 0);
      writeLocalDb(data);
    }
    return true;
  },

  async countDocuments(filter: { category?: string; sessionId?: string } = {}): Promise<number> {
    if (getDbMode() === "mongodb") {
      let query = MongoDramaModel.countDocuments();
      if (filter.category && filter.category !== "All") {
        query = query.where("category", filter.category);
      }
      if (filter.sessionId) {
        query = query.where("sessionIds", filter.sessionId);
      }
      return await query.exec();
    } else {
      let data = readLocalDb();
      if (filter.category && filter.category !== "All") {
        data = data.filter(item => item.category === filter.category);
      }
      if (filter.sessionId) {
        data = data.filter(item => item.sessionIds && item.sessionIds.includes(filter.sessionId!));
      }
      return data.length;
    }
  }
};
