import type { SantaClawConfig, TurnPayload } from './types';

export class Transport {
  private config: SantaClawConfig;

  constructor(config: SantaClawConfig) {
    this.config = config;
  }
}
