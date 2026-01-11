/**
 * Internal metric collection types used during turn processing.
 */

export interface ProviderMetrics {
  /** Total tokens consumed (input + output) */
  tokenCount: number;

  /** Character length of the generated response */
  responseLength: number;

  /** Model identifier used for this turn */
  modelId?: string;

  /** Reason the generation stopped */
  stopReason?: string;

  /** Time in milliseconds from request to first byte */
  latencyMs?: number;
}

export interface SessionMetrics {
  /** Running count of turns in this session */
  turnCount: number;

  /** Moving average coherence over last N turns */
  avgCoherence: number;

  /** Peak entropy observed in this session */
  maxEntropy: number;

  /** Number of drift events triggered */
  driftEventCount: number;
}

/**
 * Threshold configuration for drift classification.
 */
export interface DriftThresholds {
  instructionLossEchoMin: number;
  hallucinationEntropyMax: number;
  topicDriftEntropyMin: number;
  topicDriftCoherenceMax: number;
  repetitionEntropyMax: number;
  minTurnsBeforeAnalysis: number;
}

export const DEFAULT_DRIFT_THRESHOLDS: DriftThresholds = {
  instructionLossEchoMin: 0.3,
  hallucinationEntropyMax: 0.8,
  topicDriftEntropyMin: 0.7,
  topicDriftCoherenceMax: 0.6,
  repetitionEntropyMax: 0.15,
  minTurnsBeforeAnalysis: 3,
};
