import { parseServerEnv } from "@/lib/env";
import { MockAIProvider } from "./mock-provider";
import { OpenAICompatibleProvider } from "./openai-compatible-provider";
import type { AIProvider } from "./types";

export function getAIProvider(): AIProvider {
  if (typeof window !== "undefined") return new MockAIProvider();
  const env = parseServerEnv(process.env);

  if (env.AI_PROVIDER === "nvidia") {
    if (!env.NVIDIA_API_KEY) {
      throw new Error("NVIDIA_API_KEY is required when AI_PROVIDER is set to 'nvidia'.");
    }
    if (!env.AI_MODEL) {
      throw new Error("AI_MODEL is required when AI_PROVIDER is set to 'nvidia'.");
    }
    return new OpenAICompatibleProvider({
      name: "nvidia",
      apiKey: env.NVIDIA_API_KEY,
      model: env.AI_MODEL,
      baseUrl: "https://integrate.api.nvidia.com/v1",
      timeoutMs: env.AI_REQUEST_TIMEOUT_MS,
      maxRetries: env.AI_MAX_RETRIES,
    });
  }

  if (env.AI_PROVIDER === "openai") {
    if (!env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is required when AI_PROVIDER is set to 'openai'.");
    }
    if (!env.AI_MODEL) {
      throw new Error("AI_MODEL is required when AI_PROVIDER is set to 'openai'.");
    }
    return new OpenAICompatibleProvider({
      name: "openai",
      apiKey: env.OPENAI_API_KEY,
      model: env.AI_MODEL,
      baseUrl: env.OPENAI_API_BASE_URL || "https://openrouter.ai/api/v1",
      timeoutMs: env.AI_REQUEST_TIMEOUT_MS,
      maxRetries: env.AI_MAX_RETRIES,
    });
  }

  return new MockAIProvider();
}
