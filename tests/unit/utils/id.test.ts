import { generateSessionId, generateRequestId } from "../../../src/utils/id";

describe("generateSessionId", () => {
  test("starts with ses_ prefix", () => {
    const id = generateSessionId();
    expect(id).toMatch(/^ses_/);
  });

  test("has correct total length (ses_ + 12 chars)", () => {
    const id = generateSessionId();
    expect(id).toHaveLength(16);
  });

  test("contains only alphanumeric characters after prefix", () => {
    const id = generateSessionId();
    expect(id.slice(4)).toMatch(/^[a-z0-9]+$/);
  });

  test("generates unique IDs", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateSessionId()));
    expect(ids.size).toBe(100);
  });
});

describe("generateRequestId", () => {
  test("starts with req_ prefix", () => {
    const id = generateRequestId();
    expect(id).toMatch(/^req_/);
  });

  test("generates unique IDs", () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateRequestId()));
    expect(ids.size).toBe(50);
  });
});
