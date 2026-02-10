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

function detectClientType(client: Record<string, unknown>): 'anthropic' | 'openai' | 'unknown' {
  if (client.messages && typeof (client.messages as Record<string, unknown>).create === 'function') {
    return 'anthropic';
  }
  const chat = client.chat as Record<string, unknown> | undefined;
  if (chat?.completions && typeof (chat.completions as Record<string, unknown>).create === 'function') {
    return 'openai';
  }
  return 'unknown';
}

export class SantaClaw {
  static wrap<T>(client: T, config: SantaClawConfig): T {
    if (config.enabled === false) return client;

    const sessionId = config.sessionId ?? generateSessionId();
    const transport = new Transport(config);
    const type = detectClientType(client as unknown as Record<string, unknown>);

    console.log('[SantaClaw] detected client type:', type);
    return client;
  }
}
