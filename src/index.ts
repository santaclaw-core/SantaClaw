import type { SantaClawConfig } from "./types/config";
import { createMonitoredClient, type WrappedClient } from "./core/client";

export type { SantaClawConfig, ResolvedConfig } from "./types/config";
export type { DriftEvent, DriftSeverity, DriftType, IngestResponse, TurnMetrics } from "./types/events";
export type { TurnPayload, TurnData } from "./types/payloads";
export type { ProviderMetrics, SessionMetrics } from "./types/metrics";
export type { WrappedClient } from "./core/client";
export type { ProviderType } from "./interceptors/registry";

/**
 * SantaClaw — AI Agent Session Monitoring SDK
 *
 * Provides transparent instrumentation for Anthropic and OpenAI
 * SDK clients, capturing turn-level telemetry and routing it to
 * the SantaClaw analysis server for real-time drift detection.
 *
 * @example
 * ```ts
 * import Anthropic from '@anthropic-ai/sdk';
 * import { SantaClaw } from '@santaclaw/sdk';
 *
 * const anthropic = new Anthropic();
 * const client = SantaClaw.wrap(anthropic, {
 *   project: 'my-bot',
 *   endpoint: 'https://<YOUR_APP>/api/ingest',
 *   apiKey: 'sc_...',
 * });
 *
 * const response = await client.messages.create({ ... });
 * ```
 */
export class SantaClaw {
  /**
   * Wraps an AI provider client with monitoring instrumentation.
   *
   * Supports Anthropic (messages.create) and OpenAI (chat.completions.create).
   * The returned client is fully transparent — all original methods and
   * return values are preserved. Monitoring runs asynchronously and
   * never blocks or modifies the original API response.
   *
   * @param client - An Anthropic or OpenAI SDK client instance
   * @param config - Monitoring configuration
   * @returns The instrumented client with _santaclaw lifecycle hooks
   */
  static wrap<T>(client: T, config: SantaClawConfig): WrappedClient<T> {
    return createMonitoredClient(client, config);
  }
}
