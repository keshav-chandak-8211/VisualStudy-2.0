import {
  StructureExtractionResultSchema,
  VisualPlannerPromptSchema,
  type AIProvider,
  type StructureExtractionResult,
  type VisualPlannerPromptOutput,
} from "./types";

export type OpenAICompatibleProviderName = "nvidia" | "openai";

interface OpenAICompatibleProviderOptions {
  name: OpenAICompatibleProviderName;
  apiKey: string;
  model: string;
  baseUrl: string;
  timeoutMs: number;
  maxRetries: number;
}

function extractJson<T>(text: string, schema: { safeParse(input: unknown): { success: true; data: T } | { success: false } }): T {
  const candidates = [
    text.trim(),
    text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, ""),
  ];
  for (const candidate of candidates) {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        const parsed = schema.safeParse(JSON.parse(candidate.slice(start, end + 1)));
        if (parsed.success) return parsed.data;
      } catch {
        // Try the next candidate.
      }
    }
  }
  throw new Error("The AI provider returned invalid structured output.");
}

export class OpenAICompatibleProvider implements AIProvider {
  readonly name: string;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly endpoint: string;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;

  constructor(options: OpenAICompatibleProviderOptions) {
    this.name = options.name;
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.endpoint = `${options.baseUrl.replace(/\/$/, "")}/chat/completions`;
    this.timeoutMs = options.timeoutMs;
    this.maxRetries = options.maxRetries;
  }

  private async request(prompt: string, schemaName: "structure" | "visual-plan"): Promise<string> {
    let lastError: unknown = null;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const response = await fetch(this.endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: this.model,
            temperature: 0,
            messages: [
              {
                role: "system",
                content:
                  schemaName === "structure"
                    ? "You are a CBSE Science educational extraction system. Preserve exact terminology and source facts. Return only valid JSON."
                    : "You are a CBSE Science visual planning system. Preserve source facts and relationships. Return only valid JSON.",
              },
              { role: "user", content: prompt },
            ],
          }),
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`AI provider returned HTTP ${response.status}.`);
        }
        const body = await response.json() as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = body.choices?.[0]?.message?.content;
        if (!content) throw new Error("AI provider returned no structured content.");
        return content;
      } catch (error) {
        lastError = error;
        if (attempt === this.maxRetries) break;
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
      } finally {
        clearTimeout(timeout);
      }
    }
    throw lastError instanceof Error ? lastError : new Error("AI provider request failed.");
  }

  async extractStructure(fullText: string, pageCount: number): Promise<StructureExtractionResult> {
    const prompt = `Extract the educational structure for this CBSE Science material.
Total pages: ${pageCount}.
Preserve exact textbook terminology, important exam details, source page markers, and uncertainty confidence.
Return JSON with chapters, sections, topics, concepts, and relationships.

SOURCE_TEXT:
${fullText}`;
    const content = await this.request(prompt, "structure");
    return extractJson(content, StructureExtractionResultSchema);
  }

  async generateVisualPlan(prompt: string): Promise<VisualPlannerPromptOutput> {
    const content = await this.request(prompt, "visual-plan");
    return extractJson(content, VisualPlannerPromptSchema);
  }
}
