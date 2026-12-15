# NEXORA — AI agent and contributor instructions

## Product truth
- NEXORA is an early-stage, open-source learning platform, not an accredited university.
- It currently offers private course-completion credentials only; never describe them as academic degrees or state accreditation.
- Initial product locales are English and Turkish.
- The architecture is a modular monolith on Next.js App Router, TypeScript, Neon PostgreSQL, Drizzle, Neon Managed Auth, and Vercel.

## Required engineering practices
- Read the relevant installed skill guidance before substantial work: Vercel React Best Practices, Vercel Verification, Vercel Deployments & CI/CD, Neon Postgres, and Neon Auth. Load Vercel AI SDK / AI Gateway for AI features; Neon Object Storage for user/course file storage.
- Keep database access in server-only modules. Never expose database URLs, auth cookie secrets, provider keys, payment secrets, or privileged data to client components.
- Every write route must validate input, require an authenticated actor, enforce authorization on the server, validate same-origin requests, and create audit records for privileged mutations.
- Never trust a client-supplied role, user ID, course ownership claim, price, or payment status.
- Scope learner queries to the authenticated user's own records. Scope instructor queries to explicit course assignments. Admin authorization must be checked independently on every server route.
- Use additive SQL migrations. Do not use `drizzle-kit push` against production. Test migrations on an isolated Neon branch before applying them to production.
- The existing production database was initially changed directly; reconcile migration snapshots/history before switching to `drizzle-kit migrate` as the production deployment mechanism.
- Prefer parallel server data fetching when requests are independent. Avoid N+1 queries and paginate growing collections.
- Use accessible labels, keyboard-operable controls, meaningful loading/error states, and responsive layouts.
- Add unit/integration/e2e tests for security-sensitive flows. A successful TypeScript/build check is not proof of end-to-end correctness.
- Do not add dependencies without checking current official documentation and compatibility. Commit a lockfile and use deterministic installs once generated.
- Never commit .env files, credentials, private user data, or production database dumps.

## Release gates
- Check the exact Git commit and Vercel project/target before release.
- Inspect build logs and runtime logs. Report build verification separately from browser/API/database end-to-end verification.
- Do not claim email delivery until SMTP is configured and tested.
- Do not enable public sign-up for launch until email verification, abuse controls, account recovery, privacy disclosures, and support/incident processes are ready.

## AI agent security requirements
- All teaching roles are AI agents; there are no human instructors in the product operating model.
- Never describe agents as impossible to manipulate. Enforce permissions and policy outside the model with deterministic server-side checks.
- Teaching agents are least-privilege, server-only components. No arbitrary SQL, shell, filesystem, unrestricted network, secrets, admin, payment, role, or certificate-management tools.
- Treat learner input, uploads, retrieved documents, web pages, and tool outputs as untrusted data. Validate every tool call and every write in application services.
- Derive learner identity from the authenticated session; never accept agent-supplied user identity or enrollment claims.
- Add bounded tool calls, recursion, context, timeouts, quotas, spend caps, audit events, and fail-closed behavior.
- Public AI teaching is blocked until prompt-injection, cross-tenant isolation, privacy, rate-limit, output-safety, and incident-response release gates pass.

## Current known gaps
- First admin bootstrap awaits the project owner's chosen email (`INITIAL_ADMIN_EMAIL` is not set).
- Email verification is disabled and production SMTP is not configured.
- Automated unit/integration/e2e tests and a dependency lockfile are missing.
- Basic enrolled learner workspace and lesson completion tracking are implemented; video playback, richer progress analytics, assessments, certificate issuance/verification, AI instructor runtime, payments, and VR are not complete.
- The admin/instructor/dashboard UI is currently English-first; full localization is pending.
- CSP currently includes `unsafe-inline` for Next.js compatibility; move to nonce-based CSP before higher-assurance production launch.
