export interface IDrama {
  id: string;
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
  createdAt: string;
  cached?: boolean;
  isOfflineFallback?: boolean;
}

export type Theme = "light" | "dark";
