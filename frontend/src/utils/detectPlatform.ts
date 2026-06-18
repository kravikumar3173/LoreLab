/**
 * Detect social media platform from a pasted string or URL
 */
export function detectPlatform(text: string): { name: string; icon: string; color: string } {
  const url = text.toLowerCase();
  if (url.includes("twitter.com") || url.includes("x.com") || url.startsWith("@")) {
    return { name: "Twitter", icon: "🐦", color: "bg-black text-white border-zinc-800" };
  }
  if (url.includes("reddit.com") || url.startsWith("r/")) {
    return { name: "Reddit", icon: "🟠", color: "bg-orange-600/10 text-orange-500 border-orange-500/20" };
  }
  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    return { name: "YouTube", icon: "🔴", color: "bg-red-600/10 text-red-500 border-red-500/20" };
  }
  if (url.includes("discord")) {
    return { name: "Discord", icon: "💜", color: "bg-indigo-600/10 text-indigo-400 border-indigo-500/20" };
  }
  return { name: "Web", icon: "🌐", color: "bg-blue-600/10 text-blue-400 border-blue-500/20" };
}
