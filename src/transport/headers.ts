import type { ResolvedConfig } from "../types/config";
import { API_KEY_HEADER, CONTENT_TYPE_JSON, SDK_VERSION } from "../utils/constants";

/**
 * Constructs the HTTP headers required for ingest API requests.
 * Includes authentication, content type, and SDK version tracking.
 */
export function buildHeaders(config: ResolvedConfig): Record<string, string> {
  return {
    "Content-Type": CONTENT_TYPE_JSON,
    [API_KEY_HEADER]: config.apiKey,
    "X-SantaClaw-SDK": SDK_VERSION,
    "X-SantaClaw-Project": config.project,
  };
}
