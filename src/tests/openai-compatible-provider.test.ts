import { afterEach, describe, expect, it, vi } from "vitest";
import { OpenAICompatibleProvider } from "@/lib/ai/openai-compatible-provider";

describe("OpenAICompatibleProvider", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("validates and parses real-provider structure JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              chapters: [{ chapterNumber: 1, title: "Life Processes", pageNumber: 6, confidence: 0.9 }],
              sections: [],
              topics: [],
              concepts: [{
                conceptNumber: 1,
                conceptType: "process",
                title: "Photosynthesis",
                content: "Photosynthesis converts light energy into chemical energy.",
                pageNumber: 6,
                confidence: 0.9,
              }],
              relationships: [],
            }),
          },
        }],
      }),
    }));
    const provider = new OpenAICompatibleProvider({
      name: "nvidia",
      apiKey: "test-key",
      model: "test-model",
      baseUrl: "https://example.invalid/v1",
      timeoutMs: 5000,
      maxRetries: 0,
    });
    const result = await provider.extractStructure("[page 6]\nPhotosynthesis", 13);
    expect(result.chapters[0].title).toBe("Life Processes");
    expect(result.concepts[0].title).toBe("Photosynthesis");
  });

  it("rejects invalid provider JSON instead of persisting it", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: '{"unexpected":"shape"}' } }],
      }),
    }));
    const provider = new OpenAICompatibleProvider({
      name: "openai",
      apiKey: "test-key",
      model: "test-model",
      baseUrl: "https://example.invalid/v1",
      timeoutMs: 5000,
      maxRetries: 0,
    });
    await expect(provider.extractStructure("test", 1)).rejects.toThrow(
      "invalid structured output",
    );
  });
});
