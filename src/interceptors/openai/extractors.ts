/**
 * Extraction utilities for OpenAI SDK response structures.
 * Handles the Chat Completions API response format including
 * choices, usage statistics, and message parsing.
 */

/**
 * Extracts the system message content from OpenAI request params.
 */
export function extractSystemPrompt(
  params: Record<string, unknown>
): string | undefined {
  const messages = params.messages as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(messages)) return undefined;
  const systemMsg = messages.find((m) => m.role === "system");
  if (!systemMsg) return undefined;
  return typeof systemMsg.content === "string" ? systemMsg.content : undefined;
}

/**
 * Extracts the assistant response content from the first choice.
 */
export function extractResponseContent(result: unknown): string {
  const res = result as Record<string, unknown>;
  const choices = res?.choices as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(choices) || choices.length === 0) return "";
  const message = choices[0].message as Record<string, unknown> | undefined;
  return typeof message?.content === "string" ? message.content : "";
}

/**
 * Extracts total token count from the OpenAI usage object.
 */
export function extractTokenCount(result: unknown): number {
  const res = result as Record<string, unknown>;
  const usage = res?.usage as Record<string, unknown> | undefined;
  if (!usage) return 0;
  return (usage.total_tokens as number) ?? 0;
}

/**
 * Extracts the model identifier from the response.
 */
export function extractModelId(result: unknown): string | undefined {
  const res = result as Record<string, unknown>;
  return typeof res?.model === "string" ? res.model : undefined;
}

/**
 * Extracts the finish reason from the first choice.
 */
export function extractFinishReason(result: unknown): string | undefined {
  const res = result as Record<string, unknown>;
  const choices = res?.choices as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(choices) || choices.length === 0) return undefined;
  return typeof choices[0].finish_reason === "string"
    ? choices[0].finish_reason
    : undefined;
}
