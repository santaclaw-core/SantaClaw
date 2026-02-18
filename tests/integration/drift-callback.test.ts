import { SantaClaw } from "../../src/index";

describe("Drift callback behavior", () => {
  const baseConfig = {
    project: "drift-test",
    endpoint: "https://api.example.com/ingest",
    apiKey: "sc_drift_test_key",
    flushInterval: 0,
    batchSize: 1,
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("does not fire onDrift when server returns null drift", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, drift: null }),
    });

    const onDrift = jest.fn();
    const fakeClient = {
      messages: { create: jest.fn().mockResolvedValue({ content: [], usage: {} }) },
    };

    const wrapped = SantaClaw.wrap(fakeClient, { ...baseConfig, onDrift });
    await wrapped.messages.create({ messages: [] });
    await new Promise((r) => setTimeout(r, 50));

    expect(onDrift).not.toHaveBeenCalled();
    wrapped._santaclaw.destroy();
  });

  test("continues functioning after onDrift throws", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        success: true,
        drift: { severity: "high", driftType: "hallucination", description: "test", score: 0.8 },
      }),
    });

    const onDrift = jest.fn().mockImplementation(() => {
      throw new Error("callback error");
    });

    const fakeClient = {
      messages: { create: jest.fn().mockResolvedValue({ content: [], usage: {} }) },
    };

    const wrapped = SantaClaw.wrap(fakeClient, { ...baseConfig, onDrift });
    const result = await wrapped.messages.create({ messages: [] });

    expect(result).toBeDefined();
    wrapped._santaclaw.destroy();
  });

  test("original API call succeeds even when transport fails", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("server unreachable"));

    const mockResponse = { content: [{ type: "text", text: "OK" }], usage: {} };
    const fakeClient = {
      messages: { create: jest.fn().mockResolvedValue(mockResponse) },
    };

    const wrapped = SantaClaw.wrap(fakeClient, baseConfig);
    const result = await wrapped.messages.create({ messages: [] });
    expect(result).toBe(mockResponse);
    wrapped._santaclaw.destroy();
  });
});
