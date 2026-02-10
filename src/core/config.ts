import type { SantaClawConfig, ResolvedConfig } from "../types/config";
import { validateConfig } from "../utils/validation";
import { generateSessionId } from "../utils/id";
import { DEFAULT_BATCH_SIZE, DEFAULT_FLUSH_INTERVAL } from "../utils/constants";

/**
 * Resolves user-provided partial configuration into a fully
 * normalized config object with all defaults applied.
 *
 * @throws ConfigValidationError if required fields are missing or invalid
 */
export function resolveConfig(config: SantaClawConfig): ResolvedConfig {
  validateConfig(config);

  return {
    project: config.project.trim(),
    endpoint: normalizeEndpoint(config.endpoint),
    apiKey: config.apiKey,
    sessionId: config.sessionId ?? generateSessionId(),
    batchSize: config.batchSize ?? DEFAULT_BATCH_SIZE,
    flushInterval: config.flushInterval ?? DEFAULT_FLUSH_INTERVAL,
    sendContent: config.sendContent ?? false,
    enabled: config.enabled ?? true,
    metadata: config.metadata ?? {},
    onDrift: config.onDrift,
    onError: config.onError,
  };
}

/**
 * Strips trailing slashes and whitespace from the endpoint URL.
 */
function normalizeEndpoint(url: string): string {
  return url.trim().replace(/\/+$/, "");
}
