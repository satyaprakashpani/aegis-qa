# PROMPT 7 — Optional browser-local semantic matching with Transformers.js

## R — ROLE
Act as a senior browser ML engineer experienced with Transformers.js, ONNX Runtime, sentence embeddings, WebGPU/WASM and privacy-preserving inference.

## I — INSTRUCTIONS
Implement Phase 7 only, behind an explicit user opt-in feature flag. Add optional semantic matching in the browser using Transformers.js.

1. Inspect current official Transformers.js documentation and candidate model cards before choosing a model.
2. Verify model license, embedding task support, output dimensions, model download size, browser compatibility and redistribution/use terms.
3. Evaluate a compact candidate model against representative QA/SDET job descriptions and anonymised/sample resume snippets before recommending it.
4. Lazy-load model/runtime only after the user enables semantic matching.
5. Show model name, approximate download size, progress, cancellation and privacy explanation before first download.
6. Perform inference in the browser using ONNX Runtime; resume and JD text must not be sent to a hosted inference API or model host.
7. Check WebGPU support and use a supported WASM/CPU fallback where verified.
8. Cache model assets only through supported mechanisms; do not promise permanent cache retention because browser storage may be cleared.
9. On model load failure, unsupported device, cancellation or memory issue, fall back cleanly to deterministic matching.
10. Show deterministic score and semantic similarity separately. If a combined score is added, semantic contribution must initially be no more than 15–20% and cannot hide a missing critical must-have requirement.
11. Do not send embeddings, resume text or match results to Supabase.
12. Add a disable option and, where technically supported, explain how local cached model assets can be cleared.

## C — CONTEXT
Read Master Spec Sections 8, 10 and 12. Phase 5 deterministic matching is mandatory and is the source of truth. This phase is optional and must not make the core product depend on downloading or executing an ML model. The app is React/Vite JavaScript and should remain so unless a specific dependency requires otherwise and is approved.

## E — EXAMPLES
Example UI breakdown:

```json
{
  "deterministicScore": 82,
  "semanticSimilarity": 0.76,
  "semanticContributionPercent": 15,
  "combinedScore": 81,
  "missingCriticalMustHaves": ["CI/CD"],
  "modelStatus": "loaded"
}
```

This is illustrative only. Define and test the actual normalisation formula. Even if semantic similarity is high, missing `CI/CD` must remain visible when it is classified as a mandatory job requirement.

## P — PARAMETERS AND CONSTRAINTS
- Explicit opt-in only; disabled by default.
- No paid hosted inference API.
- Do not assume a particular model is suitable without checking license, task, size and sample results.
- No default test may download model weights or require WebGPU.
- Mock embedding provider for unit tests.
- Browser-local processing only; do not call Supabase/Vercel with resume/JD content.
- Keep deterministic matching available in every failure state.
- Report expected bundle-size and first-download impacts.

## O — OUTPUT
Deliver lazy-loaded embedding service, model capability checks, opt-in settings/UI, progress/cancel/failure states, score integration and privacy notes. Add mocked tests for loading, successful inference, error, cancellation, no model support, fallback and score combination. Run tests/build without downloading a model. Report exact model selection evidence, license, size, bundle impact and limitations. Stop after Phase 7.

## T — TONALITY
Technically rigorous and transparent about model limitations. Do not describe similarity as proof of skill or as an ATS score. Explain that local inference still consumes device resources and model downloads use network bandwidth.
