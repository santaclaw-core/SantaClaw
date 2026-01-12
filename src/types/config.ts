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

  /** Invoked on transport-level errors; silent by default */
  onError?: (error: Error) => void;

  /**
   * When true, response content and system prompts are transmitted
   * to the server for deeper analysis. Disabled by default to
   * preserve data privacy in production environments.
   */
  sendContent?: boolean;

  /** Master toggle to enable/disable all monitoring (default: true) */
  enabled?: boolean;

  /** Arbitrary key-value metadata attached to every turn payload */
  metadata?: Record<string, unknown>;
}

/**
 * Normalized internal configuration with all defaults resolved.
 */
export interface ResolvedConfig {
  project: string;
  endpoint: string;
  apiKey: string;
  sessionId: string;
  batchSize: number;
  flushInterval: number;
  sendContent: boolean;
  enabled: boolean;
  metadata: Record<string, unknown>;
  onDrift?: (event: import("./events").DriftEvent) => void;
  onError?: (error: Error) => void;
}
