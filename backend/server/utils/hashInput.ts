import crypto from "crypto";

/**
 * Creates an MD5 hash of the given input string.
 * Used for caching results based on input content.
 */
export function hashInput(input: string): string {
  return crypto.createHash("md5").update(input.trim().toLowerCase()).digest("hex");
}
