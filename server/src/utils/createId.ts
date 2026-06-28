import { randomBytes } from "crypto";

/**
 * Generates a compact, URL-safe, time-sortable unique identifier.
 * Format: base36 timestamp prefix + 10 random base64url chars.
 */
export function createId(): string {
  const timestamp = Date.now().toString(36);
  const random = randomBytes(8).toString("base64url").slice(0, 10);
  return `${timestamp}${random}`;
}
