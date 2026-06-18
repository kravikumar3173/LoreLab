/**
 * Simple utility to detect local keywords that might indicate sensitive content.
 * Most of the heavy lifting is handled by Gemini itself, but this serves as a backstop.
 */
export function detectSensitive(text: string): boolean {
  const sensitiveKeywords = [
    "self-harm", "suicide", "doxx", "doxxing", "harassment", "abuse", 
    "minor", "explicit", "nsfw", "gore", "murder", "hate speech"
  ];
  const lowerText = text.toLowerCase();
  return sensitiveKeywords.some(keyword => lowerText.includes(keyword));
}
