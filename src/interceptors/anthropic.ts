import type { SantaClawConfig } from '../types';
import type { Transport } from '../transport';

export function wrapAnthropic<T extends Record<string, unknown>>(
  client: T,
  config: SantaClawConfig,
  transport: Transport,
  sessionId: string
): T {
  const messages = client.messages as Record<string, unknown>;
  if (!messages || typeof messages.create !== 'function') {
    return client;
  }
  return client;
}
