import type { SantaClawConfig, TurnPayload } from './types';

export class Transport {
  private config: SantaClawConfig;
  private queue: TurnPayload[] = [];
  private batchSize: number;

  constructor(config: SantaClawConfig) {
    this.config = config;
    this.batchSize = config.batchSize ?? 1;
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
      } catch (err) {
        if (this.config.onError) {
          this.config.onError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    }
  }
}
