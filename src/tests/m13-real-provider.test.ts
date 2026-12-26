// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { extractPdfText } from "@/lib/pdf/extract";
import { getAIProvider } from "@/lib/ai/provider";
import { StructureExtractionResultSchema } from "@/lib/ai/types";

function loadLocalAiEnv() {
  try {
    for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^"|"$/g, "");
      }
    }
  } catch {
    // The test remains explicitly reported by the provider guard.
  }
}

describe.runIf(process.env.M13_REAL_PROVIDER_TEST === "1")(
  "M13 real OpenAI-compatible provider validation",
  () => {
  it("extracts a representative CBSE Life Processes chapter with source-preserving structure", async () => {
    loadLocalAiEnv();
    const provider = getAIProvider();
    if (provider.name !== "openai") {
      throw new Error(
        "Real-provider validation blocked: OpenAI-compatible credentials/model are not configured.",
      );
    }

    const pdf = readFileSync(
      "C:/Users/Keshav_The_Grinder/Class 10th/Science/Biology/jesc106.pdf",
    );
    const extracted = await extractPdfText(pdf);
    const result = await provider.extractStructure(extracted.fullText, extracted.pageCount);
    const parsed = StructureExtractionResultSchema.safeParse(result);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const text = JSON.stringify(parsed.data).toLowerCase();
    const requiredTerms = [
      "life processes",
      "nutrition",
      "respiration",
      "transportation",
      "excretion",
    ];
    const preservedTerms = requiredTerms.filter((term) => text.includes(term));
    const conceptCount = parsed.data.concepts.length;
    const relationshipCount = parsed.data.relationships.length;

    console.log(JSON.stringify({
      provider: provider.name,
      pageCount: extracted.pageCount,
      chapters: parsed.data.chapters.length,
      concepts: conceptCount,
      relationships: relationshipCount,
      terminologyPreserved: preservedTerms,
      terminologyCoverage:
        requiredTerms.length === 0
          ? 1
          : preservedTerms.length / requiredTerms.length,
    }));

    expect(parsed.data.chapters.length).toBeGreaterThan(0);
    expect(conceptCount).toBeGreaterThanOrEqual(3);
    expect(preservedTerms.length).toBeGreaterThanOrEqual(3);
  }, 180000);
});
