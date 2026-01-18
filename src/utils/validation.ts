import type { SantaClawConfig } from "../types/config";
import { API_KEY_PREFIX } from "./constants";

export class ConfigValidationError extends Error {
  constructor(field: string, reason: string) {
    super(`Invalid config.${field}: ${reason}`);
    this.name = "ConfigValidationError";
  }
}

/**
 * Validates required configuration fields and throws
 * descriptive errors for any malformed values.
 */
export function validateConfig(config: SantaClawConfig): void {
  if (!config.project || typeof config.project !== "string") {
    throw new ConfigValidationError("project", "must be a non-empty string");
  }

  if (!config.endpoint || typeof config.endpoint !== "string") {
    throw new ConfigValidationError("endpoint", "must be a valid URL string");
  }

  if (!config.endpoint.startsWith("http://") && !config.endpoint.startsWith("https://")) {
    throw new ConfigValidationError("endpoint", "must start with http:// or https://");
  }

  if (!config.apiKey || typeof config.apiKey !== "string") {
    throw new ConfigValidationError("apiKey", "must be a non-empty string");
  }

  if (!config.apiKey.startsWith(API_KEY_PREFIX)) {
    throw new ConfigValidationError("apiKey", `must start with '${API_KEY_PREFIX}'`);
  }

  if (config.batchSize !== undefined) {
    if (!Number.isInteger(config.batchSize) || config.batchSize < 1) {
      throw new ConfigValidationError("batchSize", "must be a positive integer");
    }
  }

  if (config.flushInterval !== undefined) {
    if (typeof config.flushInterval !== "number" || config.flushInterval < 0) {
      throw new ConfigValidationError("flushInterval", "must be a non-negative number");
    }
  }
}

/**
 * Sanitizes a string payload to prevent oversized transmissions.
 * Truncates content exceeding the specified byte limit.
 */
export function truncateContent(content: string, maxBytes: number): string {
  if (Buffer.byteLength(content, "utf-8") <= maxBytes) {
    return content;
  }
  const encoder = new TextEncoder();
  const encoded = encoder.encode(content);
  const truncated = encoded.slice(0, maxBytes);
  return new TextDecoder().decode(truncated);
}
