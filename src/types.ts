export interface SantaClawConfig {
  /** Project name (matches project in dashboard) */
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
  /** Callback when drift is detected */
  onDrift?: (event: DriftEvent) => void;
  /** Callback on transport errors (silent by default) */
  onError?: (error: Error) => void;
  /** Include response content in payload (default false for privacy) */
  sendContent?: boolean;
  /** Enable/disable monitoring (default true) */
  enabled?: boolean;
  /** Extra metadata to attach to every turn */
  metadata?: Record<string, unknown>;
}

export interface TurnPayload {
  sessionId: string;
  turn: {
    turnNumber: number;
    role: string;
    content?: string;
    tokenCount?: number;
    systemPrompt?: string;
  };
}

export interface IngestResponse {
  success: boolean;
  sessionId: string;
  turnNumber: number;
  metrics: {
    coherenceScore: number;
    entropyScore: number;
    instructionEcho: number;
  };
  drift: DriftEvent | null;
}

export interface DriftEvent {
  id?: string;
  severity: "critical" | "high" | "medium" | "low";
  driftType: string;
  description: string;
  score: number;
}
