import type { SantaClawConfig } from './types';

export type { SantaClawConfig, DriftEvent, TurnPayload, IngestResponse } from './types';

export class SantaClaw {
  static wrap<T>(client: T, config: SantaClawConfig): T {
    if (config.enabled === false) return client;
    return client;
  }
}
