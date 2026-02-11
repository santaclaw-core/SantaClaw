import type { ResolvedConfig } from "../types/config";
import type { SessionMetrics } from "../types/metrics";
import { Logger } from "../utils/logger";

const log = new Logger("session");

/**
 * Manages the lifecycle and state of a single monitoring session.
 * Tracks turn counts, running metrics, and session health.
 */
export class SessionManager {
  readonly sessionId: string;
  private turnCounter: number = 0;
  private coherenceHistory: number[] = [];
  private maxEntropy: number = 0;
  private driftCount: number = 0;
  private readonly config: ResolvedConfig;

  constructor(config: ResolvedConfig) {
    this.config = config;
    this.sessionId = config.sessionId;
    log.info("session initialized", this.sessionId);
  }

  /**
   * Increments the turn counter and returns the new turn number.
   */
  nextTurn(): number {
    this.turnCounter++;
    return this.turnCounter;
  }

  /**
   * Returns the current turn count for this session.
   */
  get currentTurn(): number {
    return this.turnCounter;
  }

  /**
   * Records coherence and entropy values from a processed turn.
   */
  recordMetrics(coherence: number, entropy: number): void {
    this.coherenceHistory.push(coherence);
    if (entropy > this.maxEntropy) {
      this.maxEntropy = entropy;
    }
  }

  /**
   * Increments the drift event counter.
   */
  recordDrift(): void {
    this.driftCount++;
  }

  /**
   * Computes a snapshot of aggregate session metrics.
   */
  getMetrics(): SessionMetrics {
    const len = this.coherenceHistory.length;
    const avgCoherence = len > 0
      ? this.coherenceHistory.reduce((a, b) => a + b, 0) / len
      : 1.0;

    return {
      turnCount: this.turnCounter,
      avgCoherence: Math.round(avgCoherence * 10000) / 10000,
      maxEntropy: Math.round(this.maxEntropy * 10000) / 10000,
      driftEventCount: this.driftCount,
    };
  }
}
