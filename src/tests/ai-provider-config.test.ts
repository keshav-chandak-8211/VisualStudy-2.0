// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getAIProvider } from "@/lib/ai/provider";
import { MockAIProvider } from "@/lib/ai/mock-provider";
import { OpenAICompatibleProvider } from "@/lib/ai/openai-compatible-provider";

describe("getAIProvider configuration", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.AI_PROVIDER;
    delete process.env.AI_MODEL;
    delete process.env.NVIDIA_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_BASE_URL;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("returns MockAIProvider by default", () => {
    expect(getAIProvider()).toBeInstanceOf(MockAIProvider);
  });

  it("throws an explicit error when AI_PROVIDER=nvidia is missing NVIDIA_API_KEY or AI_MODEL", () => {
    process.env.AI_PROVIDER = "nvidia";
    expect(() => getAIProvider()).toThrow("NVIDIA_API_KEY is required");

    process.env.NVIDIA_API_KEY = "nvapi-test";
    expect(() => getAIProvider()).toThrow("AI_MODEL is required");
  });

  it("throws an explicit error when AI_PROVIDER=openai is missing OPENAI_API_KEY or AI_MODEL", () => {
    process.env.AI_PROVIDER = "openai";
    expect(() => getAIProvider()).toThrow("OPENAI_API_KEY is required");

    process.env.OPENAI_API_KEY = "sk-test";
    expect(() => getAIProvider()).toThrow("AI_MODEL is required");
  });

  it("creates OpenAICompatibleProvider for nvidia and openai with trimmed credentials", () => {
    process.env.AI_PROVIDER = "nvidia";
    process.env.NVIDIA_API_KEY = "  nvapi-test  ";
    process.env.AI_MODEL = "  nvidia/nemotron  ";
    const nvidia = getAIProvider();
    expect(nvidia).toBeInstanceOf(OpenAICompatibleProvider);
    expect(nvidia.name).toBe("nvidia");

    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "  sk-test  ";
    process.env.AI_MODEL = "  deepseek-chat  ";
    process.env.OPENAI_API_BASE_URL = "https://example.invalid/v1";
    const openai = getAIProvider();
    expect(openai).toBeInstanceOf(OpenAICompatibleProvider);
    expect(openai.name).toBe("openai");
  });
});
