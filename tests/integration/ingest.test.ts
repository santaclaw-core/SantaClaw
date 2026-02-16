import { SantaClaw } from "../../src/index";

describe("Ingest integration", () => {
  const baseConfig = {
    project: "integration-test",
    endpoint: "https://api.example.com/ingest",
    apiKey: "sc_integration_test_key",
    flushInterval: 0,
    batchSize: 1,
  };

  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        success: true,
        sessionId: "ses_test",
        turnNumber: 1,
        metrics: { coherenceScore: 0.95, entropyScore: 0.2, instructionEcho: 0.88 },
        drift: null,
      }),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("sends turn payload after Anthropic messages.create", async () => {
    const mockResponse = {
      content: [{ type: "text", text: "Hello!" }],
      usage: { input_tokens: 10, output_tokens: 5 },
      model: "claude-sonnet-4-20250514",
      stop_reason: "end_turn",
    };

    const fakeClient = {
      messages: { create: jest.fn().mockResolvedValue(mockResponse) },
    };

    const wrapped = SantaClaw.wrap(fakeClient, baseConfig);
    const result = await wrapped.messages.create({ model: "claude-sonnet-4-20250514", messages: [] });

    expect(result).toBe(mockResponse);
    await new Promise((r) => setTimeout(r, 50));
    expect(global.fetch).toHaveBeenCalledTimes(1);

    const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
    expect(body.turn.turnNumber).toBe(1);
    expect(body.turn.role).toBe("assistant");
    wrapped._santaclaw.destroy();
  });

  test("fires onDrift callback when drift detected", async () => {
    const driftPayload = {
      severity: "critical",
      driftType: "instruction_loss",
      description: "Echo below threshold",
      score: 0.92,
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, drift: driftPayload }),
    });

    const onDrift = jest.fn();
    const fakeClient = {
      messages: { create: jest.fn().mockResolvedValue({ content: [], usage: {} }) },
    };

    const wrapped = SantaClaw.wrap(fakeClient, { ...baseConfig, onDrift });
    await wrapped.messages.create({ messages: [] });
    await new Promise((r) => setTimeout(r, 50));

    expect(onDrift).toHaveBeenCalledWith(expect.objectContaining({ severity: "critical" }));
    wrapped._santaclaw.destroy();
  });
});
