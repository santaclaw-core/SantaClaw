import { extractResponseContent, extractTokenCount, extractSystemPrompt } from "../../../src/interceptors/anthropic/extractors";

describe("Anthropic extractors", () => {
  test("extractResponseContent from text blocks", () => {
    const result = {
      content: [
        { type: "text", text: "Hello " },
        { type: "text", text: "World" },
      ],
    };
    expect(extractResponseContent(result)).toBe("Hello World");
  });

  test("extractResponseContent returns empty for non-array content", () => {
    expect(extractResponseContent({})).toBe("");
    expect(extractResponseContent({ content: null })).toBe("");
  });

  test("extractTokenCount from usage object", () => {
    const result = { usage: { input_tokens: 100, output_tokens: 250 } };
    expect(extractTokenCount(result)).toBe(350);
  });

  test("extractTokenCount returns 0 when usage is missing", () => {
    expect(extractTokenCount({})).toBe(0);
  });

  test("extractSystemPrompt from string", () => {
    expect(extractSystemPrompt({ system: "You are helpful" })).toBe("You are helpful");
  });

  test("extractSystemPrompt from array blocks", () => {
    const params = { system: [{ text: "Part 1" }, { text: "Part 2" }] };
    expect(extractSystemPrompt(params)).toBe("Part 1\nPart 2");
  });

  test("extractSystemPrompt returns undefined when missing", () => {
    expect(extractSystemPrompt({})).toBeUndefined();
  });
});
