export type { SantaClawConfig, DriftEvent, TurnPayload, IngestResponse } from './types';

export class SantaClaw {
  static wrap<T>(client: T): T {
    return client;
  }
}
