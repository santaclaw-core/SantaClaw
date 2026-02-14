// Metadata enrichment - iteration 3
// include finish_reason for OpenAI responses

export function enrichMetadata(
  base: Record<string, unknown>,
  params: Record<string, unknown>,
  result: unknown
): Record<string, unknown> {
  return {
    ...base,
    model: params.model as string | undefined,
    sdkVersion: '0.1.0',
    timestamp: Date.now(),
    _iter: 3,
  };
}
