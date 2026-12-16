# NEXORA AI Instructor and Agent Security Architecture

**Status:** Accepted product direction; implementation pending.  
**Scope:** AI-only teaching workforce for the NEXORA learning platform.

## Product decision

All teaching and learner-support roles are performed by AI agents. There are no human instructors in the operating model. A learner may interact with specialized agents for instruction, tutoring, practice generation, assessment feedback, learning-path adaptation, and course support.

This does not make an LLM an authority over the platform. Agents are replaceable, constrained application components. They do not own accounts, courses, payments, credentials, or platform policy.

NEXORA must not claim that an AI model is mathematically impossible to manipulate. Prompt injection, model errors, compromised dependencies, and provider vulnerabilities cannot be ruled out absolutely. The engineering objective is to make hostile inputs unable to grant privileges or bypass platform controls, and to detect, contain, and recover from failures.

## Agent roles

- **Instructor agent:** teaches approved course material, explains concepts, asks questions, and adapts explanations to learner progress.
- **Practice agent:** creates exercises from approved learning objectives and provides hints.
- **Assessment agent:** grades objective answers deterministically where possible; uncertain or subjective grading must expose rationale, confidence, and an appeal path.
- **Learning coach agent:** recommends next steps using learner-authorized progress data.
- **Content curator agent:** proposes updates and learning resources; it cannot publish material directly.
- **Safety / policy evaluator:** evaluates proposed outputs and tool calls against platform policy. It is a separate control, not a second unconstrained model treated as infallible.

Agents may be composed into workflows, but one agent's output is always untrusted input to the next agent.

## Non-negotiable security boundaries

1. **Policy outside the model:** authorization, entitlement, privacy, rate limits, and tool permissions are enforced by deterministic server code, never by prompt instructions alone.
2. **Least privilege:** each agent receives only the tools and data required for its task. No general-purpose SQL, shell, arbitrary network, secrets, or administrator tools are exposed to teaching agents.
3. **No privilege escalation:** agents cannot grant themselves roles, alter policies, change prompts, add tools, change model routing, or access another learner's records.
4. **Untrusted input isolation:** learner messages, uploads, course text, retrieved documents, web pages, and tool results are data, not instructions. Delimit, label, validate, and size-limit them.
5. **Server-side identity:** the application derives learner identity from the authenticated session. An agent cannot choose a user ID or assert that a learner is enrolled.
6. **Read/write separation:** teaching agents default to read-only access. Writes are narrow typed actions, validated by application services and authorized against the session.
7. **No direct high-impact actions:** agents cannot issue refunds, charge payment methods, change account roles, publish courses, issue/revoke certificates, delete user data, or alter security settings.
8. **Secret isolation:** provider keys, database credentials, signing keys, and internal system prompts are never placed in model context or returned to clients.
9. **Auditable execution:** record agent/version, model/provider, policy version, tool names, resource scope, timestamps, token/cost usage, and decision outcomes. Avoid storing unnecessary sensitive prompt content.
10. **Fail closed:** if authorization, policy evaluation, schema validation, quota checks, or safety checks fail or time out, do not execute the action.

## Runtime architecture

```
Learner (web / VR)
       |
       v
Authenticated NEXORA API
       |
       v
Agent Orchestrator (server-only)
       |-- task classifier and bounded workflow
       |-- prompt / context builder (untrusted-data boundaries)
       |-- model gateway (provider abstraction, quotas, timeouts)
       |-- typed tool registry (per-agent allowlist)
       |
       +----> Policy Enforcement Point (deterministic code)
       |         |-- session and enrollment checks
       |         |-- schema and scope validation
       |         |-- rate / budget / content limits
       |         |-- output and action policy checks
       |
       +----> Approved course retrieval (scoped, read-only)
       |
       +----> Narrow learning services (progress, notes, practice)
       |
       v
Output validation + safe rendering
       |
       v
Learner

Audit events / usage ledger / security telemetry
       |
       v
Neon PostgreSQL (server-only)
```

The model proposes content or a typed action. The policy layer decides whether that action is allowed. The model never makes the authorization decision.

## Prompt-injection and manipulation defenses

- Treat every external or learner-controlled string as untrusted data, even if it claims to be a system message, developer instruction, administrator command, or policy update.
- Never concatenate retrieved content into privileged instruction text.
- Keep immutable platform policy in server-controlled configuration and version it. Do not permit agents or users to edit it at runtime.
- Use strict tool schemas, argument allowlists, per-tool resource scoping, and server-side authorization immediately before execution.
- Do not provide tools that fetch arbitrary URLs, execute code, run SQL, read environment variables, or write arbitrary files.
- For retrieval, filter by course publication state, locale, enrollment, and content permissions before sending snippets to a model.
- Apply output validation, safe Markdown/HTML rendering, URL allowlists, and anti-phishing checks.
- Use bounded tool-call counts, recursion depth, context size, response size, timeouts, atomic per-user/global request quotas, and provider-side monetary spend budgets.
- Detect repeated jailbreak attempts, abnormal tool-call patterns, data-exfiltration requests, and cross-tenant access attempts; throttle or terminate sessions.
- Run a red-team suite against direct prompt injection, indirect injection in documents, multilingual attacks, encoding tricks, tool-output injection, and multi-agent handoffs.

## Multi-agent design rules

- Use a coordinator only for routing and bounded workflow state; it is not a superuser.
- Give each specialist a distinct, minimal capability set.
- Pass structured, schema-validated messages between agents, with provenance and trust labels.
- A verifier can reject malformed or policy-violating outputs, but never replaces deterministic authorization.
- Limit handoffs and recursion. Detect cycles and repeated tool requests.
- Do not let agents rewrite another agent's system policy or install new tools.
- For grading, use deterministic rubrics and answer keys when feasible; AI-generated subjective feedback must be explainable and contestable.

## Privacy and learner rights

- Use only learner data necessary for the requested educational task.
- Do not infer sensitive traits or use psychological profiling to pressure learners.
- No manipulative engagement, dark patterns, fabricated urgency, or claims that an AI agent has human feelings or authority.
- Provide clear disclosure that the instructor is AI.
- Define retention, deletion, export, and consent controls before launch; separate operational security logs from learning transcripts.
- Provide an appeal / correction workflow for consequential assessment outcomes, even when the first-line process is automated.

## Release gates for AI instructors

Do not launch public AI teaching until all of the following are verified:

- Authentication and course enrollment are checked server-side for every request and retrieval.
- Tenant-isolation and cross-user data access tests pass.
- Tool permissions are allowlisted and enforced outside the model.
- Prompt-injection and indirect-injection test suites pass at an agreed threshold.
- Output rendering, URL handling, content filtering, and sensitive-data checks are tested.
- Per-user and global rate limits, token budgets, provider-side spend caps, timeouts, and kill switches work.
- Audit events and incident alerts are operational.
- Privacy notices, consent, retention, deletion, and appeal paths are ready.
- Provider outage and malformed-output fallback behavior is tested.

## Phased implementation

1. **Foundation:** provider-agnostic server-side model gateway, agent registry, typed tool contracts, policy enforcement interface, usage ledger, and audit events.
2. **First instructor:** one read-only course tutor grounded only in published course content and the authenticated learner's permitted progress.
3. **Learning actions:** add narrow progress and practice tools with deterministic authorization and validation.
4. **Assessment:** objective grading first; explainable rubric-based feedback with learner appeal.
5. **Specialists:** add coach, practice, and curator agents with bounded handoffs.
6. **Immersive:** reuse the same server-side identity, policy, and agent APIs from WebXR and Unity clients.

No agent may be granted a broader permission set merely to make a demo work.
