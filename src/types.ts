export interface SantaClawConfig {
  /** Project name */
  project: string;
  /** Ingest endpoint URL */
  endpoint: string;
  /** API key (sc_...) from dashboard settings */
  apiKey: string;
  /** Session ID — auto-generated if not provided */
  sessionId?: string;
  /** Max turns to batch before flushing */
  batchSize?: number;
  /** Flush interval in ms (default 5000) */
  flushInterval?: number;
}
