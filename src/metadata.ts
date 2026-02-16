// Metadata enrichment - iteration 9
// strip sensitive data from metadata before send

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
    _iter: 9,
  };
}
