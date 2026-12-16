# First AI Instructor Runtime

**Status:** Initial implementation scaffold; provider configuration and production safeguards still required.

## Endpoint

`POST /api/ai/instructor`

Request JSON:

```json
{ "lessonId": "enrolled-course-lesson-uuid", "message": "Can you explain this concept?" }
```

The route derives the learner from the Neon Auth session. It only retrieves lesson context when the authenticated learner has an active or completed enrollment in a published course. It sends a bounded lesson excerpt and one question to a server-configured OpenAI-compatible chat-completions endpoint. It does not expose provider credentials to the browser and does not give the model tools, SQL, account access, or write permissions.

## Server environment

Configure these only in the server environment (Vercel project environment variables):

- `AI_BASE_URL`: trusted provider base URL, for example the provider's API base URL.
- `AI_API_KEY`: provider secret.
- `AI_MODEL`: exact model identifier supported by the selected provider.
- `AI_INSTRUCTOR_ENABLED`: must be exactly `true` to enable the endpoint; defaults to disabled.

The route is intentionally unavailable (503) until all three values exist. HTTPS is required except for loopback development endpoints. Never put these values in `NEXT_PUBLIC_*` variables.

## Current limitations — not production-ready

- This is a single-turn MVP endpoint; conversation history is not persisted.
- The endpoint is disabled unless `AI_INSTRUCTOR_ENABLED=true`. The kill switch is checked server-side on every request.
- Atomic Neon counters enforce 3 requests/user/minute, 30 requests/user/UTC day, and 500 requests/platform/UTC day. Counters are one row per scope and reset as the UTC window advances.
- These request ceilings are protective limits, not a monetary spend cap: actual provider charges depend on model pricing and input tokens. Configure provider-side hard spending limits/alerts before enabling the endpoint for learners.
- A database quota failure blocks provider calls (fail closed).
- There is no independent output moderation or prompt-injection evaluation service yet. The system prompt is defense-in-depth, not a guarantee against model manipulation.
- Provider compatibility must be verified against the selected provider and model.
- No streaming, voice, avatar, or VR integration yet.
- Add automated tests for enrollment isolation, cross-user access, malformed provider output, oversized payloads, provider timeouts, and prompt-injection cases before launch.

## Security boundary

The model is never an authorization authority. The route checks authentication and enrollment in application code before provider invocation. The model receives no tools and cannot perform writes. Lesson content and learner text are explicitly treated as untrusted data. Authorization failures and provider failures fail closed.
