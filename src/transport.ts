import type { SantaClawConfig, TurnPayload } from './types';

export class Transport {
  private config: SantaClawConfig;
  private queue: TurnPayload[] = [];

  constructor(config: SantaClawConfig) {
    this.config = config;
  }

  send(payload: TurnPayload): void {
    this.queue.push(payload);
    console.log('[SantaClaw] queued turn', payload.turn.turnNumber);
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    const batch = this.queue.splice(0);
    console.log('[SantaClaw] flushing', batch.length, 'turns');
  }
}
