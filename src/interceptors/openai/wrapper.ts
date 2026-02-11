import type { ResolvedConfig } from "../../types/config";
import type { TurnPayload } from "../../types/payloads";
import type { TransportLayer } from "../../transport/http";
import type { SessionManager } from "../../core/session";
import {
  extractSystemPrompt,
  extractResponseContent,
  extractTokenCount,
  extractModelId,
  extractFinishReason,
} from "./extractors";
import { Logger } from "../../utils/logger";

const log = new Logger("openai");

/**
 * Instruments an OpenAI SDK client by proxying the
 * chat.completions.create() method to capture turn telemetry.
 */
export function wrapOpenAIClient<T extends Record<string, unknown>>(
  client: T,
  config: ResolvedConfig,
  transport: TransportLayer,
  session: SessionManager
): T {
  const chat = client.chat as Record<string, unknown> | undefined;
  const completions = chat?.completions as Record<string, unknown> | undefined;
  if (!completions || typeof completions.create !== "function") {
    log.warn("client.chat.completions.create not found — skipping instrumentation");
    return client;
  }

  const originalCreate = completions.create.bind(completions);

  completions.create = async function (...args: unknown[]) {
    const result = await (originalCreate as Function)(...args);

    try {
      const turnNumber = session.nextTurn();
      const params = (args[0] ?? {}) as Record<string, unknown>;
      const systemPrompt = extractSystemPrompt(params);
      const responseContent = extractResponseContent(result);
      const tokenCount = extractTokenCount(result);
      const modelId = extractModelId(result);
      const finishReason = extractFinishReason(result);

      const payload: TurnPayload = {
        sessionId: session.sessionId,
        turn: {
          turnNumber,
          role: "assistant",
          content: config.sendContent ? responseContent : undefined,
          tokenCount,
          systemPrompt: config.sendContent ? systemPrompt : undefined,
          providerMeta: {
            provider: "openai",
            model: modelId,
            finishReason,
            responseLength: responseContent.length,
          },
        },
      };

      transport.send(payload);
      log.debug(`captured turn ${turnNumber}`, { tokenCount, modelId });
    } catch (err) {
      log.error("failed to capture turn metrics", err);
    }

    return result;
  };

  return client;
}
