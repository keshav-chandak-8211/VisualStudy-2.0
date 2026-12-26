import { parseServerEnv } from "@/lib/env";
import { MockAIProvider } from "./mock-provider";
import { OpenAICompatibleProvider } from "./openai-compatible-provider";
import type { AIProvider } from "./types";

export function getAIProvider(): AIProvider {
  if (typeof window !== "undefined") return new MockAIProvider();
  const env = parseServerEnv(process.env);
  if (env.AI_PROVIDER === "nvidia") {
    if (!env.NVIDIA_API_KEY || !env.AI_MODEL) return new MockAIProvider();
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
    const apiKey = env.OPENAI_API_KEY;
    if (!apiKey || !env.AI_MODEL) return new MockAIProvider();
    return new OpenAICompatibleProvider({
      name: "openai",
      apiKey,
      model: env.AI_MODEL,
      baseUrl: "https://api.openai.com/v1",
      timeoutMs: env.AI_REQUEST_TIMEOUT_MS,
      maxRetries: env.AI_MAX_RETRIES,
    });
  }
  return new MockAIProvider();
}
