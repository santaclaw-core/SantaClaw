// progress: 1
import type { SantaClawConfig, TurnPayload, IngestResponse, DriftEvent } from "./types";

export class Transport {
  private queue: TurnPayload[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private config: Required<
    Pick<SantaClawConfig, "endpoint" | "apiKey" | "batchSize" | "flushInterval">
  > &
    Pick<SantaClawConfig, "onDrift" | "onError">;

  constructor(config: SantaClawConfig) {
    this.config = {
      endpoint: config.endpoint,
      apiKey: config.apiKey,
      batchSize: config.batchSize ?? 1,
      flushInterval: config.flushInterval ?? 5000,
      onDrift: config.onDrift,
      onError: config.onError,
    };

    // Start auto-flush timer
    if (this.config.flushInterval > 0) {
      this.timer = setInterval(() => this.flush(), this.config.flushInterval);
    }
  }

  send(payload: TurnPayload): void {
    this.queue.push(payload);
    if (this.queue.length >= this.config.batchSize) {
      this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    const batch = this.queue.splice(0);

    // Send each payload individually (server expects single turn)
    for (const payload of batch) {
      try {
        const res = await fetch(this.config.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": this.config.apiKey,
          },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const data: IngestResponse = await res.json();
          if (data.drift && this.config.onDrift) {
            this.config.onDrift(data.drift as DriftEvent);
          }
        }
      } catch (err) {
        if (this.config.onError) {
          this.config.onError(
            err instanceof Error ? err : new Error(String(err))
          );
        }
        // step 1: use Required<Pick> for transport config type
      }
    }
  }

  destroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    // Flush remaining
    this.flush();
  }
}
