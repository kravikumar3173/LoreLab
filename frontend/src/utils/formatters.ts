/**
 * Utility functions for clean text and date representations
 */

/**
 * Returns a relative, human-readable date representation
 */
export function formatRelativeTime(dateInput: string | Date | number): string {
  const date = typeof dateInput === "string" || typeof dateInput === "number" 
    ? new Date(dateInput) 
    : dateInput;

  if (isNaN(date.getTime())) {
    return "recent";
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) {
    return "just now";
  }
  if (diffMins < 60) {
    return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  }
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  }
  if (diffDays === 1) {
    return "yesterday";
  }
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  // Fallback to formatted locale string
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

/**
 * Shorthand string clipper
 */
export function truncateText(text: string, maxLen: number = 80): string {
  if (text.length <= maxLen) return text;
  return text.substring(0, maxLen).trim() + "...";
}
