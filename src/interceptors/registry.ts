import type { ResolvedConfig } from "../types/config";
import type { TransportLayer } from "../transport/http";
import type { SessionManager } from "../core/session";
import { wrapAnthropicClient } from "./anthropic/wrapper";
import { wrapOpenAIClient } from "./openai/wrapper";

export type ProviderType = "anthropic" | "openai" | "unknown";

/**
 * Detects the AI provider by inspecting the client's API surface.
 * Uses duck-typing to identify Anthropic (messages.create) and
 * OpenAI (chat.completions.create) clients.
 */
export function detectProvider(client: Record<string, unknown>): ProviderType {
  if (hasAnthropicSignature(client)) return "anthropic";
  if (hasOpenAISignature(client)) return "openai";
  return "unknown";
}

function hasAnthropicSignature(client: Record<string, unknown>): boolean {
  const messages = client.messages as Record<string, unknown> | undefined;
  return !!messages && typeof messages.create === "function";
}

function hasOpenAISignature(client: Record<string, unknown>): boolean {
  const chat = client.chat as Record<string, unknown> | undefined;
  const completions = chat?.completions as Record<string, unknown> | undefined;
  return !!completions && typeof completions.create === "function";
}

/**
 * Applies the appropriate provider interceptor to the client.
 */
export function applyInterceptor<T extends Record<string, unknown>>(
  client: T,
  provider: ProviderType,
  config: ResolvedConfig,
  transport: TransportLayer,
  session: SessionManager
): T {
  switch (provider) {
    case "anthropic":
      return wrapAnthropicClient(client, config, transport, session);
    case "openai":
      return wrapOpenAIClient(client, config, transport, session);
    default:
      return client;
  }
}
