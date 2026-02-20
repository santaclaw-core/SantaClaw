import type { SantaClawConfig, DriftEvent } from "./types";
import { Transport } from "./transport";
import { wrapAnthropic } from "./interceptors/anthropic";
import { wrapOpenAI } from "./interceptors/openai";

export type { SantaClawConfig, DriftEvent, TurnPayload, IngestResponse } from "./types";

function generateSessionId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "ses_";
  for (let i = 0; i < 12; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

function detectClientType(client: Record<string, unknown>): "anthropic" | "openai" | "unknown" {
  // Anthropic: has client.messages.create
  if (
    client.messages &&
    typeof (client.messages as Record<string, unknown>).create === "function"
  ) {
    return "anthropic";
  }

  // OpenAI: has client.chat.completions.create
  const chat = client.chat as Record<string, unknown> | undefined;
  if (
    chat?.completions &&
    typeof (chat.completions as Record<string, unknown>).create === "function"
  ) {
    return "openai";
  }

  return "unknown";
}

export class SantaClaw {
  /**
   * Wrap an Anthropic or OpenAI client with monitoring.
   *
   * @example
   * ```ts
   * import Anthropic from '@anthropic-ai/sdk';
   * import { SantaClaw } from '@santaclaw/sdk';
   *
   * const anthropic = new Anthropic();
   * const client = SantaClaw.wrap(anthropic, {
   *   project: 'my-bot',
   *   endpoint: 'https://your-app.com/api/ingest',
   *   apiKey: 'sc_...',
   * });
   *
   * // Use client normally — monitoring happens in the background
   * const response = await client.messages.create({ ... });
   * ```
   */
  static wrap<T>(client: T, config: SantaClawConfig): T & { _santaclaw: { destroy: () => void } } {
    if (config.enabled === false) {
      return client as T & { _santaclaw: { destroy: () => void } };
    }

    const sessionId = config.sessionId ?? generateSessionId();
    const transport = new Transport(config);
    const obj = client as unknown as Record<string, unknown>;
    const type = detectClientType(obj);

    let wrapped: T;
    if (type === "anthropic") {
      wrapped = wrapAnthropic(obj, config, transport, sessionId) as unknown as T;
    } else if (type === "openai") {
      wrapped = wrapOpenAI(obj, config, transport, sessionId) as unknown as T;
    } else {
      console.warn(
        "[SantaClaw] Could not detect client type (Anthropic or OpenAI). Monitoring disabled."
      );
      wrapped = client;
    }

    // Attach destroy method for cleanup
    (wrapped as Record<string, unknown>)._santaclaw = {
      destroy: () => transport.destroy(),
    };

    return wrapped as T & { _santaclaw: { destroy: () => void } };
  }
}
// validation step 13
