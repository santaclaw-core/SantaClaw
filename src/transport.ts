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
}
