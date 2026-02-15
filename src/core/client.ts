import type { SantaClawConfig } from "../types/config";
import type { DriftEvent } from "../types/events";
import { resolveConfig } from "./config";
import { SessionManager } from "./session";
import { TransportLayer } from "../transport/http";
import { detectProvider, applyInterceptor } from "../interceptors/registry";
import { Logger } from "../utils/logger";

const log = new Logger("client");

/**
 * Wrappable client reference returned by SantaClaw.wrap().
 * Preserves the original client type while attaching lifecycle hooks.
 */
export type WrappedClient<T> = T & {
  _santaclaw: {
    destroy: () => void;
    session: SessionManager;
  };
};

/**
 * Core client factory that instruments an AI provider SDK instance
 * with transparent monitoring capabilities.
 *
 * @param client - An Anthropic or OpenAI SDK client instance
 * @param config - Monitoring configuration
 * @returns The same client with monitoring proxies attached
 */
export function createMonitoredClient<T>(
  client: T,
  config: SantaClawConfig
): WrappedClient<T> {
  const resolved = resolveConfig(config);

  if (!resolved.enabled) {
    log.info("monitoring disabled via config");
    return client as WrappedClient<T>;
  }

  const session = new SessionManager(resolved);
  const transport = new TransportLayer(resolved);
  const obj = client as unknown as Record<string, unknown>;

  const provider = detectProvider(obj);
  if (provider === "unknown") {
    log.warn("unrecognized client — monitoring will not be active");
    return client as WrappedClient<T>;
  }

  log.info(`detected provider: ${provider}, session: ${session.sessionId}`);

  const wrapped = applyInterceptor(obj, provider, resolved, transport, session);

  (wrapped as Record<string, unknown>)._santaclaw = {
    destroy: () => {
      log.info("destroying client, flushing remaining turns");
      transport.destroy();
    },
    session,
  };

  return wrapped as unknown as WrappedClient<T>;
}
