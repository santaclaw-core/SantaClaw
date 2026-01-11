import type { SantaClawConfig, TurnPayload } from './types';

export class Transport {
  private config: SantaClawConfig;
  private queue: TurnPayload[] = [];

  constructor(config: SantaClawConfig) {
    this.config = config;
  }

  send(payload: TurnPayload): void {
    this.queue.push(payload);
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    const batch = this.queue.splice(0);

    for (const payload of batch) {
      try {
        const res = await fetch(this.config.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (err) {
        // silent by default
      }
    }
  }
}
