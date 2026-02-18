import { validateConfig, ConfigValidationError } from "../../../src/utils/validation";

describe("validateConfig", () => {
  const validConfig = {
    project: "test",
    endpoint: "https://api.example.com/ingest",
    apiKey: "sc_test123",
  };

  test("passes for valid config", () => {
    expect(() => validateConfig(validConfig)).not.toThrow();
  });

  test("throws ConfigValidationError for empty project", () => {
    expect(() => validateConfig({ ...validConfig, project: "" }))
      .toThrow(ConfigValidationError);
  });

  test("throws for invalid endpoint protocol", () => {
    expect(() => validateConfig({ ...validConfig, endpoint: "ws://bad" }))
      .toThrow("http");
  });

  test("throws for missing sc_ prefix on apiKey", () => {
    expect(() => validateConfig({ ...validConfig, apiKey: "invalid_key" }))
      .toThrow("sc_");
  });

  test("throws for non-integer batchSize", () => {
    expect(() => validateConfig({ ...validConfig, batchSize: 1.5 }))
      .toThrow("batchSize");
  });

  test("throws for negative flushInterval", () => {
    expect(() => validateConfig({ ...validConfig, flushInterval: -100 }))
      .toThrow("flushInterval");
  });
});
