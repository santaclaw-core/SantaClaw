import type { SantaClawConfig } from './types';
import { Transport } from './transport';

export type { SantaClawConfig, DriftEvent, TurnPayload, IngestResponse } from './types';

export class SantaClaw {
  static wrap<T>(client: T, config: SantaClawConfig): T {
    if (config.enabled === false) return client;

    const transport = new Transport(config);
    return client;
  }
}
