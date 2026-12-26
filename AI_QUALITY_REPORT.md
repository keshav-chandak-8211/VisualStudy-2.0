# AI Quality and Provider Validation Report

**Date:** 2026-12-26

## Status

Real-provider validation is pending. The current environment has no configured `AI_PROVIDER`, `AI_MODEL`, NVIDIA API key, or OpenAI API key.

The mock provider remains explicitly development-only and must not be presented as real educational-accuracy evidence.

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

## Real-Provider Acceptance Criteria

Before real-provider educational accuracy may be claimed:

1. Use a configured NVIDIA or OpenAI-compatible provider.
2. Evaluate at least representative CBSE Science chapters, not only synthetic strings.
3. Measure terminology preservation.
4. Measure concept and missing-detail recall.
5. Record false-covered and false-missing coverage cases.
6. Have results reviewed against NCERT source text.
