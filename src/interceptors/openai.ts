import type { SantaClawConfig, TurnPayload } from '../types';
import type { Transport } from '../transport';

export function wrapOpenAI<T extends Record<string, unknown>>(
  client: T,
  config: SantaClawConfig,
  transport: Transport,
  sessionId: string
): T {
  let turnCounter = 0;
  const chat = client.chat as Record<string, unknown> | undefined;
  const completions = chat?.completions as Record<string, unknown> | undefined;
  if (!completions || typeof completions.create !== 'function') {
    return client;
  }

  const originalCreate = completions.create.bind(completions);

  completions.create = async function (...args: unknown[]) {
    const result = await (originalCreate as Function)(...args);
    turnCounter++;

    const payload: TurnPayload = {
      sessionId,
      turn: {
        turnNumber: turnCounter,
        role: 'assistant',
      },
    };

    transport.send(payload);
    return result;
  };

  return client;
}
