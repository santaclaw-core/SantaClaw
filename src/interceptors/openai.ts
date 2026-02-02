import type { SantaClawConfig } from '../types';
import type { Transport } from '../transport';

export function wrapOpenAI<T extends Record<string, unknown>>(
  client: T,
  config: SantaClawConfig,
  transport: Transport,
  sessionId: string
): T {
  const chat = client.chat as Record<string, unknown> | undefined;
  const completions = chat?.completions as Record<string, unknown> | undefined;
  if (!completions || typeof completions.create !== 'function') {
    return client;
  }
  return client;
}
