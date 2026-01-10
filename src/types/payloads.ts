/**
 * Wire-format payload transmitted to the ingest endpoint.
 * Constructed by interceptors after each provider API call.
 */
export interface TurnPayload {
  sessionId: string;
  turn: TurnData;
}

export interface TurnData {
  /** Monotonically increasing turn counter within the session */
  turnNumber: number;

  /** Role of the message author (typically "assistant") */
  role: string;

  /** Response content — only populated when sendContent is enabled */
  content?: string;

  /** Total token consumption for this turn */
  tokenCount?: number;

  /** System prompt text — only populated when sendContent is enabled */
  systemPrompt?: string;

  /** Provider-specific metadata (model name, stop reason, etc.) */
  providerMeta?: Record<string, unknown>;
}
