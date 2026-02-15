import { extractResponseContent, extractTokenCount, extractSystemPrompt } from "../../../src/interceptors/openai/extractors";

describe("OpenAI extractors", () => {
  test("extractResponseContent from choices", () => {
    const result = {
      choices: [{ message: { content: "Response text" } }],
    };
    expect(extractResponseContent(result)).toBe("Response text");
  });

  test("extractResponseContent returns empty for no choices", () => {
    expect(extractResponseContent({ choices: [] })).toBe("");
    expect(extractResponseContent({})).toBe("");
  });

  test("extractTokenCount from usage.total_tokens", () => {
    const result = { usage: { total_tokens: 500 } };
    expect(extractTokenCount(result)).toBe(500);
  });

  test("extractTokenCount returns 0 when usage missing", () => {
    expect(extractTokenCount({})).toBe(0);
  });

  test("extractSystemPrompt from messages array", () => {
    const params = {
      messages: [
        { role: "system", content: "System instruction" },
        { role: "user", content: "Hello" },
      ],
    };
    expect(extractSystemPrompt(params)).toBe("System instruction");
  });

  test("extractSystemPrompt returns undefined when no system message", () => {
    const params = { messages: [{ role: "user", content: "Hello" }] };
    expect(extractSystemPrompt(params)).toBeUndefined();
  });
});
