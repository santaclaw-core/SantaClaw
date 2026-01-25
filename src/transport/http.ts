import type { ResolvedConfig } from "../types/config";
import type { TurnPayload } from "../types/payloads";
import type { IngestResponse, DriftEvent } from "../types/events";
import { PayloadQueue } from "./queue";
import { buildHeaders } from "./headers";
import { Logger } from "../utils/logger";

const log = new Logger("transport");

/**
 * Manages HTTP communication with the SantaClaw ingest server.
 * Handles payload queuing, automatic flushing, and drift event
 * dispatching back to the client callback.
 */
export class TransportLayer {
  private readonly queue: PayloadQueue;
  private readonly config: ResolvedConfig;
  private readonly headers: Record<string, string>;
  private timer: ReturnType<typeof setInterval> | null = null;
  private flushing: boolean = false;

  constructor(config: ResolvedConfig) {
    this.config = config;
    this.queue = new PayloadQueue();
    this.headers = buildHeaders(config);

    if (config.flushInterval > 0) {
      this.timer = setInterval(() => this.flush(), config.flushInterval);
      log.debug(`auto-flush timer started: ${config.flushInterval}ms`);
    }
  }

  /**
   * Enqueues a turn payload and triggers a flush if the
   * batch size threshold has been reached.
   */
  send(payload: TurnPayload): void {
    this.queue.enqueue(payload);
    log.debug(`queued turn ${payload.turn.turnNumber}, buffer size: ${this.queue.size}`);

    if (this.queue.size >= this.config.batchSize) {
      this.flush();
    }
  }

  /**
   * Drains the queue and transmits all buffered payloads
   * to the ingest endpoint. Fires onDrift for any returned
   * drift events. Errors are routed to onError or silenced.
   */
  async flush(): Promise<void> {
    if (this.flushing || this.queue.isEmpty) return;
    this.flushing = true;

    const batch = this.queue.drain();
    log.debug(`flushing ${batch.length} payload(s)`);

    for (const payload of batch) {
      try {
        const res = await fetch(this.config.endpoint, {
          method: "POST",
          headers: this.headers,
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const data: IngestResponse = await res.json();
          if (data.drift && this.config.onDrift) {
            this.config.onDrift(data.drift as DriftEvent);
          }
        } else {
          log.warn(`ingest returned ${res.status}`);
        }
      } catch (err) {
        if (this.config.onError) {
          this.config.onError(
            err instanceof Error ? err : new Error(String(err))
          );
        }
      }
    }

    this.flushing = false;
  }

  /**
   * Stops the auto-flush timer and drains remaining payloads.
   * Should be called when the monitored client is being torn down.
   */
  destroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      log.debug("auto-flush timer stopped");
    }
    this.flush();
  }
}
