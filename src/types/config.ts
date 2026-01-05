/**
 * Primary configuration for the SantaClaw monitoring client.
 * All monitoring behavior is controlled through these options.
 */
export interface SantaClawConfig {
  /** Project identifier registered in the SantaClaw dashboard */
  project: string;

  /** Ingest endpoint URL for the SantaClaw server */
  endpoint: string;

  /** API key issued from Dashboard > Settings (sc_ prefixed) */
  apiKey: string;

  /** Session identifier — auto-generated with ses_ prefix if omitted */
  sessionId?: string;

  /** Number of turns to buffer before flushing to server (default: 1) */
  batchSize?: number;

  /** Interval in milliseconds between automatic flushes (default: 5000) */
  flushInterval?: number;

  /** Invoked when the server detects context drift in the session */
  onDrift?: (event: import("./events").DriftEvent) => void;

  /** Invoked on transport-level errors