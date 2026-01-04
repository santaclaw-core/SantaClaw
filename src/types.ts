export interface SantaClawConfig {
  /** Project name */
  project: string;
  /** Ingest endpoint URL */
  endpoint: string;
  /** API key (sc_...) */
  apiKey: string;
  /** Session ID */
  sessionId?: string;
}
