import { TransportLayer } from "../../../src/transport/http";
import type { ResolvedConfig } from "../../../src/types/config";

function makeConfig(overrides: Partial<ResolvedConfig> = {}): ResolvedConfig {
  return {
    project: "test",
    endpoint: "https://api.example.com/ingest",
    apiKey: "sc_test",
    sessionId: "ses_test",
    batchSize: 1,
    flushInterval: 0,
    sendContent: false,
    enabled: true,
    metadata: {},
    ...overrides,
  };
}

describe("TransportLayer", () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, drift: null }),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("sends payload via HTTP POST on flush", async () => {
    const transport = new TransportLayer(makeConfig());
    transport.send({ sessionId: "ses_1", turn: { turnNumber: 1, role: "assistant" } });
    await transport.flush();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    transport.destroy();
  });

  test("includes X-API-Key header in requests", async () => {
    const transport = new TransportLayer(makeConfig({ apiKey: "sc_mykey123" }));
    transport.send({ sessionId: "ses_1", turn: { turnNumber: 1, role: "assistant" } });
    await transport.flush();
    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].headers["X-API-Key"]).toBe("sc_mykey123");
    transport.destroy();
  });

  test("invokes onDrift when server returns drift event", async () => {
    const driftEvent = { severity: "high", driftType: "hallucination", description: "test", score: 0.9 };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, drift: driftEvent }),
    });

    const onDrift = jest.fn();
    const transport = new TransportLayer(makeConfig({ onDrift, batchSize: 100 }));
    transport.send({ sessionId: "ses_1", turn: { turnNumber: 5, role: "assistant" } });
    await transport.flush();
    expect(onDrift).toHaveBeenCalledWith(driftEvent);
    transport.destroy();
  });

  test("invokes onError on network failure", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("network down"));
    const onError = jest.fn();
    const transport = new TransportLayer(makeConfig({ onError }));
    transport.send({ sessionId: "ses_1", turn: { turnNumber: 1, role: "assistant" } });
    await transport.flush();
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
    transport.destroy();
  });

  test("silences errors when no onError callback", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("fail"));
    const transport = new TransportLayer(makeConfig());
    transport.send({ sessionId: "ses_1", turn: { turnNumber: 1, role: "assistant" } });
    await expect(transport.flush()).resolves.toBeUndefined();
    transport.destroy();
  });
});
