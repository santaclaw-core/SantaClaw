import type { ResolvedConfig } from "../../types/config";
import type { TurnPayload } from "../../types/payloads";
import type { TransportLayer } from "../../transport/http";
import type { SessionManager } from "../../core/session";
import {
  extractSystemPrompt,
  extractResponseContent,
  extractTokenCount,
  extractModelId,
  extractStopReason,
} from "./extractors";
import { Logger } from "../../utils/logger";

const log = new Logger("anthropic");

/**
 * Instruments an Anthropic SDK client by proxying the
 * messages.create() method to capture turn telemetry.
 *
 * The proxy is fully transparent — the original response
 * is always returned unmodified, and monitoring failures
 * never propagate to the caller.
 */
export function wrapAnthropicClient<T extends Record<string, unknown>>(
  client: T,
  config: ResolvedConfig,
  transport: TransportLayer,
  session: SessionManager
): T {
  const messages = client.messages as Record<string, unknown>;
  if (!messages || typeof messages.create !== "function") {
    log.warn("client.messages.create not found — skipping instrumentation");
    return client;
  }

  const originalCreate = messages.create.bind(messages);

  messages.create = async function (...args: unknown[]) {
    const result = await (originalCreate as Function)(...args);

    try {
      const turnNumber = session.nextTurn();
      const params = (args[0] ?? {}) as Record<string, unknown>;
      const systemPrompt = extractSystemPrompt(params);
      const responseContent = extractResponseContent(result);
      const tokenCount = extractTokenCount(result);
      const modelId = extractModelId(result);
      const stopReason = extractStopReason(result);

      const payload: TurnPayload = {
        sessionId: session.sessionId,
        turn: {
          turnNumber,
          role: "assistant",
          content: config.sendContent ? responseContent : undefined,
          tokenCount,
          systemPrompt: config.sendContent ? systemPrompt : undefined,
          providerMeta: {
            provider: "anthropic",
            model: modelId,
            stopReason,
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
