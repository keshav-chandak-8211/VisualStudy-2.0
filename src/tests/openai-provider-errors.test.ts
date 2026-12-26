import { afterEach, describe, expect, it, vi } from "vitest";
import { OpenAICompatibleProvider } from "@/lib/ai/openai-compatible-provider";

describe("OpenAI-compatible provider error handling", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns actionable billing guidance for HTTP 402 without retrying", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 402,
      text: async () => "payment required",
    });
    vi.stubGlobal("fetch", fetchMock);

    const provider = new OpenAICompatibleProvider({
      name: "openai",
      apiKey: "test-key",
      model: "test-model",
      baseUrl: "https://openrouter.ai/api/v1",
      timeoutMs: 5000,
      maxRetries: 2,
    });
    await expect(provider.extractStructure("test", 1)).rejects.toThrow("HTTP 402");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns actionable NVIDIA_API_KEY guidance for HTTP 401 without retrying", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => "unauthorized",
    });
    vi.stubGlobal("fetch", fetchMock);

    const provider = new OpenAICompatibleProvider({
      name: "nvidia",
      apiKey: "nvapi-invalid",
      model: "nvidia/nemotron",
      baseUrl: "https://integrate.api.nvidia.com/v1",
      timeoutMs: 5000,
      maxRetries: 2,
    });
    await expect(provider.extractStructure("test", 1)).rejects.toThrow("NVIDIA_API_KEY");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to omitting response_format when a provider returns HTTP 400", async () => {
    const validPayload = {
      choices: [
        {
          message: {
            content: JSON.stringify({
              chapters: [{ chapterNumber: 1, title: "Life Processes", pageNumber: 1, confidence: 0.9 }],
              sections: [],
              topics: [],
              concepts: [],
              relationships: [],
            }),
          },
        },
      ],
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => "response_format unsupported",
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => validPayload,
      });
    vi.stubGlobal("fetch", fetchMock);

    const provider = new OpenAICompatibleProvider({
      name: "nvidia",
      apiKey: "nvapi-test",
      model: "nvidia/nemotron",
      baseUrl: "https://integrate.api.nvidia.com/v1",
      timeoutMs: 5000,
      maxRetries: 0,
    });

    const result = await provider.extractStructure("test", 1);
    expect(result.chapters[0].title).toBe("Life Processes");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const secondCallBody = JSON.parse(fetchMock.mock.calls[1][1].body as string);
    expect(secondCallBody.response_format).toBeUndefined();
  });

  it("retries transient HTTP 503 responses up to maxRetries", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      text: async () => "service unavailable",
    });
    vi.stubGlobal("fetch", fetchMock);

    const provider = new OpenAICompatibleProvider({
      name: "openai",
      apiKey: "test-key",
      model: "test-model",
      baseUrl: "https://example.invalid/v1",
      timeoutMs: 5000,
      maxRetries: 1,
    });

    await expect(provider.extractStructure("test", 1)).rejects.toThrow("HTTP 503");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
