# AI Quality and Provider Validation Report

**Date:** 2026-12-26

## Status

Real-provider validation remains blocked by provider billing. An approved call against `jesc106.pdf` using OpenCode Zen's DeepSeek V4 Pro returned HTTP 402. No real-provider accuracy measurements were produced.

Provider-independent engineering checks are complete for this checkpoint. The mock provider remains explicitly development-only and must not be presented as real educational-accuracy evidence.

## Implemented Validation

Representative deterministic tests now cover:

- Covered, partial, and missing Photosynthesis/Stomata coverage.
- Valid CBSE paraphrasing.
- Missing marking-point detection.
- Preservation of essential terminology in feedback.
- Real-provider structured output parsing and invalid-output rejection.

## Measured Local Results

The automated suite reports these representative educational cases as passing, but this is not real-provider accuracy:

- Valid Photosynthesis paraphrase: pass threshold.
- Weak "Plants make food" answer: missing-point detection pass.
- Missing Stomata detail: missing-point identification pass.
- Invalid provider structured output: rejected.
- Local NCERT `jesc106.pdf`: PDF text extraction and mock concept page references were checked against the exact extracted source page; detected co-occurrence relationship endpoints resolve to concepts on the same page.
- Processing pipeline regression: source page spans are passed through to concept persistence and extracted relationship numbers map to the corresponding persisted concept UUIDs.
- Mock diagram workflow: generated nodes retain the document ID, page number, and source concept ID; relationship edges are mapped to the nodes for the referenced concepts.
- Mock recall workflow: generated questions retain the concept source page; deterministic evaluation accepts the supplied expected answer.
- Real OpenRouter NCERT extraction attempts: blocked by HTTP 402 or unusable free-model output; no educational accuracy result was claimed.
- Direct DeepSeek API NCERT extraction attempt: blocked by HTTP 402; no educational accuracy result was claimed.
- OpenCode Zen DeepSeek V4 Pro NCERT extraction attempt: blocked by HTTP 402; no educational accuracy result was claimed.

The local NCERT and mock checks verify page traceability and data plumbing only. Mock co-occurrence edges, deterministic recall scoring, and schema-valid diagrams do not establish semantic relationship correctness or real-provider educational accuracy.

## Real-Provider Acceptance Criteria

Before real-provider educational accuracy may be claimed:

1. Use a configured NVIDIA or OpenAI-compatible provider with billing available.
2. Evaluate at least representative CBSE Science chapters, not only synthetic strings.
3. Measure terminology preservation.
4. Measure concept and missing-detail recall.
5. Record false-covered and false-missing coverage cases.
6. Have results reviewed against NCERT source text.
