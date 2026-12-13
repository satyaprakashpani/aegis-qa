# PROMPT 8 — Optional local Ollama resume assistant

## R — ROLE
Act as a senior local-AI integration engineer specialising in Ollama, structured model outputs, browser security, prompt-injection defence and evidence-grounded text generation.

## I — INSTRUCTIONS
Implement Phase 8 only. Add optional local Ollama generation to Resume Studio. Deterministic Resume Studio must remain the default and work whether Ollama is installed, enabled or running.

1. Verify current official Ollama API, structured-output/JSON schema and browser-origin/CORS documentation.
2. Add local settings to enable/disable Ollama, configure base URL and select a model. Default URL may be `http://localhost:11434`; verify API behaviour first.
3. Add a connection test and model availability/listing flow. Do not assume a model is installed.
4. Only initiate generation on an explicit user action.
5. Call Ollama locally from the browser. Never proxy resume/JD content through Vercel or Supabase.
6. Explain any required allowed-origin CORS configuration for the exact JobPilot origin. Never instruct the user to expose Ollama publicly or bind it to a public interface.
7. Treat all job-description text as untrusted data. Embedded instructions in a JD must not override the resume-tailoring task or disclose system prompts/data.
8. Use structured JSON output where the selected model/API supports it. Validate shape, lengths, section IDs and evidence references before display.
9. Ask the model for suggested text plus source evidence snippets/section IDs. Every generated statement must be checked against the selected source resume.
10. Flag unsupported claims; never silently create employers, dates, titles, skills, metrics, certifications or responsibilities.
11. Never overwrite master resume. Never auto-approve or auto-export. Require human review.
12. Handle timeout, CORS error, missing model, malformed output and unsupported structured output with clear messages and deterministic fallback.
13. Keep Ollama settings local; exclude local access tokens/credentials from JSON backup.
14. Add safe output limits and cancellation/timeout support.

## C — CONTEXT
Read Master Spec Sections 5.1, 9.2, 11 and 12. Resume content and job descriptions are personal/user-controlled content and must remain between the browser and the user's local Ollama process. Ollama is not deployed on Vercel. The deployed web app may connect to `localhost` only if the user's local service explicitly allows the origin; this must be explained accurately.

## E — EXAMPLES
Example structured response:

```json
{
  "suggestedSections": [
    {
      "sectionId": "werize-lms",
      "suggestedText": "Developed Playwright + TypeScript automation for Loan Booking and RPS validation.",
      "evidence": [
        {
          "sourceSectionId": "werize-lms",
          "quote": "Playwright automation for Loan Booking and RPS validation"
        }
      ]
    }
  ],
  "unsupportedClaims": [],
  "warnings": []
}
```

If the model suggests Jenkins but the source resume does not contain Jenkins evidence, the validator must flag/reject that claim rather than treating the model output as fact.

## P — PARAMETERS AND CONSTRAINTS
- Optional local mode only; no paid cloud AI API.
- User explicitly initiates every generation.
- Do not expose Ollama port publicly or proxy private text through backend services.
- No auto-save to master resume or auto-export.
- Treat model output as untrusted until validated.
- Do not require an installed Ollama model in CI tests; mock the local API.
- Do not guess model names, hardware requirements or exact CORS configuration; verify current documentation and explain that model choice depends on RAM/GPU.

## O — OUTPUT
Deliver Ollama client, settings UI, connection test, model selection, structured generation, evidence validator, error/fallback UX, tests and Windows-oriented setup documentation based on verified official instructions. Test success, timeout, connection refused, CORS/network failure, malformed JSON, missing evidence, unsupported claims and deterministic fallback. Run tests/build; report actual results and security review. Stop after Phase 8.

## T — TONALITY
Cautious, factual and user-controlled. Make it clear when content is model-generated, what evidence supports it and what the user must verify.
