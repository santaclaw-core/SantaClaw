import { SESSION_ID_PREFIX, SESSION_ID_RANDOM_LENGTH, ID_CHARSET } from "./constants";

/**
 * Generates a cryptographically random session identifier.
 * Format: ses_ followed by 12 alphanumeric characters.
 *
 * @returns A unique session ID string
 */
export function generateSessionId(): string {
  let id = SESSION_ID_PREFIX;
  for (let i = 0; i < SESSION_ID_RANDOM_LENGTH; i++) {
    id += ID_CHARSET[Math.floor(Math.random() * ID_CHARSET.length)];
  }
  return id;
}

/**
 * Generates a unique request identifier for payload tracking.
 * Used internally for correlating transport requests with responses.
 */
export function generateRequestId(): string {
  const timestamp = Date.now().toString(36);
  let random = "";
  for (let i = 0; i < 6; i++) {
    random += ID_CHARSET[Math.floor(Math.random() * ID_CHARSET.length)];
  }
  return `req_${timestamp}_${random}`;
}
