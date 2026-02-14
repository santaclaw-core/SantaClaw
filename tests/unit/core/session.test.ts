import { SessionManager } from "../../../src/core/session";
import type { ResolvedConfig } from "../../../src/types/config";

function makeConfig(overrides: Partial<ResolvedConfig> = {}): ResolvedConfig {
  return {
    project: "test",
    endpoint: "https://api.example.com/ingest",
    apiKey: "sc_test",
    sessionId: "ses_test123",
    batchSize: 1,
    flushInterval: 5000,
    sendContent: false,
    enabled: true,
    metadata: {},
    ...overrides,
  };
}

describe("SessionManager", () => {
  test("initializes with zero turn count", () => {
    const session = new SessionManager(makeConfig());
    expect(session.currentTurn).toBe(0);
  });

  test("increments turn counter on nextTurn()", () => {
    const session = new SessionManager(makeConfig());
    expect(session.nextTurn()).toBe(1);
    expect(session.nextTurn()).toBe(2);
    expect(session.nextTurn()).toBe(3);
    expect(session.currentTurn).toBe(3);
  });

  test("exposes configured session ID", () => {
    const session = new SessionManager(makeConfig({ sessionId: "ses_abc" }));
    expect(session.sessionId).toBe("ses_abc");
  });

  test("computes average coherence from recorded metrics", () => {
    const session = new SessionManager(makeConfig());
    session.recordMetrics(0.9, 0.1);
    session.recordMetrics(0.7, 0.3);
    session.recordMetrics(0.8, 0.2);
    const metrics = session.getMetrics();
    expect(metrics.avgCoherence).toBe(0.8);
  });

  test("tracks maximum entropy across turns", () => {
    const session = new SessionManager(makeConfig());
    session.recordMetrics(0.9, 0.3);
    session.recordMetrics(0.8, 0.7);
    session.recordMetrics(0.7, 0.5);
    expect(session.getMetrics().maxEntropy).toBe(0.7);
  });

  test("counts drift events", () => {
    const session = new SessionManager(makeConfig());
    session.recordDrift();
    session.recordDrift();
    expect(session.getMetrics().driftEventCount).toBe(2);
  });
});
