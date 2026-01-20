import type { SantaClawConfig } from '../types';
import type { Transport } from '../transport';

export function wrapAnthropic<T extends Record<string, unknown>>(
  client: T,
  config: SantaClawConfig,
  transport: Transport,
  sessionId: string
): T {
  return client;
}
