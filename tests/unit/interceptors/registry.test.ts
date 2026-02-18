import { detectProvider } from "../../../src/interceptors/registry";

describe("detectProvider", () => {
  test("detects Anthropic client by messages.create", () => {
    const client = { messages: { create: jest.fn() } };
    expect(detectProvider(client)).toBe("anthropic");
  });

  test("detects OpenAI client by chat.completions.create", () => {
    const client = { chat: { completions: { create: jest.fn() } } };
    expect(detectProvider(client)).toBe("openai");
  });

  test("returns unknown for unrecognized clients", () => {
    expect(detectProvider({})).toBe("unknown");
    expect(detectProvider({ foo: "bar" })).toBe("unknown");
  });

  test("prioritizes Anthropic when both signatures present", () => {
    const client = {
      messages: { create: jest.fn() },
      chat: { completions: { create: jest.fn() } },
    };
    expect(detectProvider(client)).toBe("anthropic");
  });
});
