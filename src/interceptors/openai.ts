import type { SantaClawConfig, TurnPayload } from "../types";
import type { Transport } from "../transport";

/**
 * Wraps an OpenAI client instance.
 * Proxies `chat.completions.create()` to capture turn data after the API call.
 */
export function wrapOpenAI<T extends Record<string, unknown>>(
  client: T,
  config: SantaClawConfig,
  transport: Transport,
  sessionId: string
): T {
  let turnCounter = 0;

  const chat = client.chat as Record<string, unknown> | undefined;
  const completions = chat?.completions as Record<string, unknown> | undefined;
  if (!completions || typeof completions.create !== "function") {
    return client; // Not an OpenAI client
  }

  const originalCreate = completions.create.bind(completions);

  completions.create = async function (...args: unknown[]) {
    const result = await (originalCreate as Function)(...args);
    turnCounter++;

    const params = (args[0] ?? {}) as Record<string, unknown>;
    const systemPrompt = extractOpenAISystemPrompt(params);
    const responseContent = extractOpenAIContent(result);
    const tokenCount = extractOpenAITokens(result);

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

    transport.send(payload);

    return result;
  };

  return client;
}

function extractOpenAISystemPrompt(params: Record<string, unknown>): string | undefined {
  const messages = params.messages as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(messages)) return undefined;
  const systemMsg = messages.find((m) => m.role === "system");
  if (!systemMsg) return undefined;
  return typeof systemMsg.content === "string" ? systemMsg.content : undefined;
}

function extractOpenAIContent(result: unknown): string {
  const res = result as Record<string, unknown>;
  const choices = res?.choices as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(choices) || choices.length === 0) return "";
  const message = choices[0].message as Record<string, unknown> | undefined;
  return typeof message?.content === "string" ? message.content : "";
}

function extractOpenAITokens(result: unknown): number {
  const res = result as Record<string, unknown>;
  const usage = res?.usage as Record<string, unknown> | undefined;
  if (!usage) return 0;
  return ((usage.total_tokens as number) ?? 0);
}
