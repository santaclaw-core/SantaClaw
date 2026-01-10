/**
 * Represents a context drift event detected by the analysis engine.
 * Drift events indicate that the AI agent's behavior has deviated
 * from expected parameters during an active session.
 */
export interface DriftEvent {
  /** Server-assigned unique identifier for this event */
  id?: string;

  /** Classified severity level based on composite scoring */
  severity: DriftSeverity;

  /** Category of drift behavior detected */
  driftType: DriftType;

  /** Human-readable description of the drift condition */
  description: string;

  /** Composite drift score normalized to [0, 1] */
  score: number;
}

export type DriftSeverity = "critical" | "high" | "medium" | "low";

export type DriftType =
  | "instruction_loss"
  | "hallucination"
  | "topic_drift"
  | "repetition"
  | "coherence_degradation";

/**
 * Server response after processing an ingested turn.
 * Contains computed metrics and any detected drift events.
 */
export interface IngestResponse {
  success: boolean;
  sessionId: string;
  turnNumber: number;
  metrics: TurnMetrics;
  drift: DriftEvent | null;
}

/**
 * Quantified metrics computed from a single turn.
 */
export interface TurnMetrics {
  /** Response consistency relative to session history [0, 1] */
  coherenceScore: number;

  /** Vocabulary diversity / randomness indicator [0, 1] */
  entropyScore: number;

  /** System prompt directive adherence [0, 1] */
  instructionEcho: number;
}
