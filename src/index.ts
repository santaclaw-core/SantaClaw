import type { SantaClawConfig } from './types';
import { Transport } from './transport';

export type { SantaClawConfig, DriftEvent, TurnPayload, IngestResponse } from './types';

function generateSessionId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = 'ses_';
  for (let i = 0; i < 12; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export class SantaClaw {
  static wrap<T>(client: T, config: SantaClawConfig): T {
    if (config.enabled === false) return client;

    const sessionId = config.sessionId ?? generateSessionId();
    const transport = new Transport(config);
    return client;
  }
}
