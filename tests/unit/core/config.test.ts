import { resolveConfig } from "../../../src/core/config";

describe("resolveConfig", () => {
  const validConfig = {
    project: "test-project",
    endpoint: "https://api.example.com/ingest",
    apiKey: "sc_test1234567890abcdef",
  };

  test("resolves defaults for optional fields", () => {
    const resolved = resolveConfig(validConfig);
    expect(resolved.batchSize).toBe(1);
    expect(resolved.flushInterval).toBe(5000);
    expect(resolved.sendContent).toBe(false);
    expect(resolved.enabled).toBe(true);
    expect(resolved.sessionId).toMatch(/^ses_/);
  });

  test("preserves user-provided optional values", () => {
    const resolved = resolveConfig({
      ...validConfig,
      batchSize: 5,
      flushInterval: 10000,
      sendContent: true,
      sessionId: "custom_id",
    });
    expect(resolved.batchSize).toBe(5);
    expect(resolved.flushInterval).toBe(10000);
    expect(resolved.sendContent).toBe(true);
    expect(resolved.sessionId).toBe("custom_id");
  });

  test("trims whitespace from project name", () => {
    const resolved = resolveConfig({ ...validConfig, project: "  my-project  " });
    expect(resolved.project).toBe("my-project");
  });

  test("strips trailing slashes from endpoint", () => {
    const resolved = resolveConfig({
      ...validConfig,
      endpoint: "https://api.example.com/ingest///",
    });
    expect(resolved.endpoint).toBe("https://api.example.com/ingest");
  });

  test("throws on missing project", () => {
    expect(() => resolveConfig({ ...validConfig, project: "" })).toThrow("project");
  });

  test("throws on missing endpoint", () => {
    expect(() => resolveConfig({ ...validConfig, endpoint: "" })).toThrow("endpoint");
  });

  test("throws on invalid endpoint protocol", () => {
    expect(() => resolveConfig({ ...validConfig, endpoint: "ftp://bad" })).toThrow("endpoint");
  });

  test("throws on missing apiKey", () => {
    expect(() => resolveConfig({ ...validConfig, apiKey: "" })).toThrow("apiKey");
  });

  test("throws on apiKey without sc_ prefix", () => {
    expect(() => resolveConfig({ ...validConfig, apiKey: "bad_key" })).toThrow("sc_");
  });

  test("throws on negative batchSize", () => {
    expect(() => resolveConfig({ ...validConfig, batchSize: -1 })).toThrow("batchSize");
  });
});
