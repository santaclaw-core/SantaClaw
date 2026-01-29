/**
 * Extraction utilities for Anthropic SDK response structures.
 * Handles the Messages API response format including content
 * blocks, usage statistics, and system prompt configurations.
 */

/**
 * Extracts the system prompt from Anthropic request parameters.
 * Supports both string and array-of-blocks formats.
 */
export function extractSystemPrompt(
  params: Record<string, unknown>
): string | undefined {
  const sys = params.system;
  if (typeof sys === "string") return sys;
  if (Array.isArray(sys)) {
    return sys
      .map((block: Record<string, unknown>) =>
        typeof block.text === "string" ? block.text : ""
      )
      .join("\n");
  }
  return undefined;
}

/**
 * Concatenates text content from Anthropic response content blocks.
 * Filters for text-type blocks and joins their content.
 */
export function extractResponseContent(result: unknown): string {
  const res = result as Record<string, unknown>;
  const content = res?.content;
  if (!Array.isArray(content)) return "";
  return content
    .map((block: Record<string, unknown>) => {
      if (block.type === "text" && typeof block.text === "string") {
        return block.text;
      }
      return "";
    })
    .join("");
}

/**
 * Extracts total token consumption from the Anthropic usage object.
 * Sums both input and output token counts.
 */
export function extractTokenCount(result: unknown): number {
  const res = result as Record<string, unknown>;
  const usage = res?.usage as Record<string, unknown> | undefined;
  if (!usage) return 0;
  const input = (usage.input_tokens as number) ?? 0;
  const output = (usage.output_tokens as number) ?? 0;
  return input + output;
}

/**
 * Extracts the model identifier from the response object.
 */
export function extractModelId(result: unknown): string | undefined {
  const res = result as Record<string, unknown>;
  return typeof res?.model === "string" ? res.model : undefined;
}

/**
 * Extracts the stop reason from the response object.
 */
export function extractStopReason(result: unknown): string | undefined {
  const res = result as Record<string, unknown>;
  return typeof res?.stop_reason === "string" ? res.stop_reason : undefined;
}
