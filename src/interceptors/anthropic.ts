import type { SantaClawConfig, TurnPayload } from "../types";
import type { Transport } from "../transport";

/**
 * Wraps an Anthropic client instance.
 * Proxies `messages.create()` to capture turn data after the API call.
 */
export function wrapAnthropic<T extends Record<string, unknown>>(
  client: T,
  config: SantaClawConfig,
  transport: Transport,
  sessionId: string
): T {
  let turnCounter = 0;

  const messages = client.messages as Record<string, unknown>;
  if (!messages || typeof messages.create !== "function") {
    return client; // Not an Anthropic client
  }

  const originalCreate = messages.create.bind(messages);

  messages.create = async function (...args: unknown[]) {
    const result = await (originalCreate as Function)(...args);
    turnCounter++;

    // Extract data from request and response
    const params = (args[0] ?? {}) as Record<string, unknown>;
    const systemPrompt = extractSystemPrompt(params);
    const responseContent = extractAnthropicContent(result);
    const tokenCount = extractAnthropicTokens(result);

    const payload: TurnPayload = {
      sessionId,
      turn: {
        turnNumber: turnCounter,
        role: "assistant",
        content: config.sendContent ? responseContent : undefined,
        tokenCount,
        systemPrompt: config.sendContent ? systemPrompt : undefined,
      },
    };

    // Fire and forget — never block the original response
    transport.send(payload);

    return result;
  };

  return client;
}

function extractSystemPrompt(params: Record<string, unknown>): string | undefined {
  const sys = params.system;
  if (typeof sys === "string") return sys;
  if (Array.isArray(sys)) {
    return sys
      .map((b: Record<string, unknown>) =>
        typeof b.text === "string" ? b.text : ""
      )
      .join("\n");
  }
  return undefined;
}

function extractAnthropicContent(result: unknown): string {
  const res = result as Record<string, unknown>;
  const content = res?.content;
  if (!Array.isArray(content)) return "";
  return content
    .map((block: Record<string, unknown>) => {
      if (block.type === "text" && typeof block.text === "string")
        return block.text;
      return "";
    })
    .join("");
}

function extractAnthropicTokens(result: unknown): number {
  const res = result as Record<string, unknown>;
  const usage = res?.usage as Record<string, unknown> | undefined;
  if (!usage) return 0;
  return ((usage.output_tokens as number) ?? 0) + ((usage.input_tokens as number) ?? 0);
}
