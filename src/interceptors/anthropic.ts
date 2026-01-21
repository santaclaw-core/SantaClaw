import type { SantaClawConfig } from '../types';
import type { Transport } from '../transport';

export function wrapAnthropic<T extends Record<string, unknown>>(
  client: T,
  config: SantaClawConfig,
  transport: Transport,
  sessionId: string
): T {
  let turnCounter = 0;
  const messages = client.messages as Record<string, unknown>;
  if (!messages || typeof messages.create !== 'function') {
    return client;
  }

  const originalCreate = messages.create.bind(messages);

  messages.create = async function (...args: unknown[]) {
    const result = await (originalCreate as Function)(...args);
    turnCounter++;
    return result;
  };

  return client;
}
