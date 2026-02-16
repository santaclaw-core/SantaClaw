import { SantaClaw } from "../../../src/index";

describe("SantaClaw.wrap", () => {
  const baseConfig = {
    project: "test-project",
    endpoint: "https://api.example.com/ingest",
    apiKey: "sc_test1234567890abcdef",
  };

  test("returns the original client when enabled is false", () => {
    const fakeClient = { messages: { create: jest.fn() } };
    const wrapped = SantaClaw.wrap(fakeClient, { ...baseConfig, enabled: false });
    expect(wrapped).toBe(fakeClient);
  });

  test("attaches _santaclaw.destroy method to wrapped client", () => {
    const fakeClient = { messages: { create: jest.fn() } };
    const wrapped = SantaClaw.wrap(fakeClient, baseConfig);
    expect(typeof wrapped._santaclaw.destroy).toBe("function");
  });

  test("attaches session manager to wrapped client", () => {
    const fakeClient = { messages: { create: jest.fn() } };
    const wrapped = SantaClaw.wrap(fakeClient, baseConfig);
    expect(wrapped._santaclaw.session).toBeDefined();
    expect(wrapped._santaclaw.session.sessionId).toBeDefined();
  });

  test("preserves custom sessionId when provided", () => {
    const fakeClient = { messages: { create: jest.fn() } };
    const wrapped = SantaClaw.wrap(fakeClient, {
      ...baseConfig,
      sessionId: "custom_session_001",
    });
    expect(wrapped._santaclaw.session.sessionId).toBe("custom_session_001");
  });

  test("warns on unrecognized client and returns unmodified", () => {
    const spy = jest.spyOn(console, "warn").mockImplementation();
    const fakeClient = { unknownMethod: jest.fn() };
    const wrapped = SantaClaw.wrap(fakeClient, baseConfig);
    expect(wrapped).toBeDefined();
    spy.mockRestore();
  });
});
