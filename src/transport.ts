import type { SantaClawConfig, TurnPayload, IngestResponse } from './types';

export class Transport {
  private config: SantaClawConfig;
  private queue: TurnPayload[] = [];
  private batchSize: number;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(config: SantaClawConfig) {
    this.config = config;
    this.batchSize = config.batchSize ?? 1;
    const interval = config.flushInterval ?? 5000;
    if (interval > 0) {
      this.timer = setInterval(() => this.flush(), interval);
    }
  }

  send(payload: TurnPayload): void {
    this.queue.push(payload);
    if (this.queue.length >= this.batchSize) {
      this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    const batch = this.queue.splice(0);
    for (const payload of batch) {
      try {
        const res = await fetch(this.config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': this.config.apiKey,
          },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data: IngestResponse = await res.json();
          // TODO: handle drift events
        }
      } catch (err) {
        if (this.config.onError) {
          this.config.onError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    }
  }

  destroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.flush();
  }
}
