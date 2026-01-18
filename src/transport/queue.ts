import type { TurnPayload } from "../types/payloads";
import { Logger } from "../utils/logger";

const log = new Logger("queue");

/**
 * Thread-safe bounded queue for buffering turn payloads
 * before they are flushed to the ingest endpoint.
 */
export class PayloadQueue {
  private buffer: TurnPayload[] = [];
  private readonly maxSize: number;

  constructor(maxSize: number = 1000) {
    this.maxSize = maxSize;
  }

  /**
   * Enqueues a payload. If the buffer is at capacity,
   * the oldest entry is evicted to prevent memory exhaustion.
   */
  enqueue(payload: TurnPayload): void {
    if (this.buffer.length >= this.maxSize) {
      log.warn("queue capacity reached, evicting oldest payload");
      this.buffer.shift();
    }
    this.buffer.push(payload);
  }

  /**
   * Atomically drains and returns all buffered payloads.
   */
  drain(): TurnPayload[] {
    const batch = this.buffer.splice(0);
    return batch;
  }

  /**
   * Returns the current number of buffered payloads.
   */
  get size(): number {
    return this.buffer.length;
  }

  /**
   * Returns true if the buffer contains no payloads.
   */
  get isEmpty(): boolean {
    return this.buffer.length === 0;
  }
}
