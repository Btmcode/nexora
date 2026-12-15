# NEXORA technical audit — 15 December 2026

## Scope and evidence

Reviewed the repository tree, Next.js routes and components, authentication helpers, Drizzle schema and SQL migrations, GitHub Actions workflow, Neon public-schema tables, Vercel project environment-variable names, deployment metadata, and recent build logs.

The current codebase is a **foundation-stage modular monolith**, not a complete online university or production-ready SaaS.

## Verified

- Next.js App Router, TypeScript, Tailwind, Node.js 22.
- Vercel project linked to `Btmcode/nexora`; production region `fra1`.
- Neon PostgreSQL database in EU Central and Neon Managed Auth tables exist.
- Public tables exist for app users, roles, courses, modules, lessons, enrollments, lesson progress, certificates, audit logs, and instructor assignments.
- Basic email/password sign-up and sign-in UI, protected dashboard, public EN/TR course catalog, authenticated self-enrollment.
- Basic server-checked admin/instructor roles, course authoring APIs, module/lesson creation, admin role controls, and instructor assignment controls.
- Latest verified deployment for commit `8e821f9` reached Vercel state `READY`; build compiled and TypeScript passed. Runtime/browser end-to-end testing was not completed.
- Production runtime log query for the recent 30-minute window returned no error/fatal entries.

## Issues fixed during this audit

1. Corrected an escaped newline accidentally inserted in the admin page, which had caused a production build failure.
2. Added the missing `0002_roles_and_instructors` entry to Drizzle's migration journal.
3. Added a guard against removing the final administrator.
4. Updated README, architecture, and roadmap so they describe the actual repository layout and implemented features rather than stale planned-state descriptions.

## Remaining high-priority work

### P0 — before public launch

- Configure the first administrator using `INITIAL_ADMIN_EMAIL`; it is currently absent from Vercel project environment variables. Remove it after bootstrap and verify the stored role.
- Enable email verification and configure a production SMTP provider. Current Neon Auth settings have email verification disabled; this is not appropriate for open public registration.
- Add automated tests for authorization, cross-user access, role changes, course authoring, enrollment idempotency, and webhook-style mutation boundaries.
- Add a reproducible dependency lockfile and change CI to use `npm ci`. The repository currently has no package lock and CI uses `npm install`.
- Add security headers/CSP, request rate limiting for application write endpoints, and structured error monitoring.
- Complete browser/API/database end-to-end tests for sign-up, sign-in, dashboard, course enrollment, instructor creation, and admin role workflows.
- Review legal/privacy requirements (KVKK/GDPR, cross-border transfers, consumer/payment/tax rules, educational advertising and local regulatory scope).

### P1 — learning product completeness

- Basic enrolled learner dashboard, enrollment-protected lesson pages, and lesson progress read/write are implemented.
- Add video playback, bookmarks, notes, and richer learning analytics.
- Add assessment/quiz authoring and grading.
- Add private certificate issuance, QR verification, and revocation workflows.
- Add course editing, archive, module/lesson editing, ordering, and deletion with audit trails.
- Add search, pagination, and filters to admin and catalog views.
- Add full localization for dashboard, admin, and instructor workspaces.

### P2 — intelligence and immersive layers

- Add AI tutor using Vercel AI SDK with a provider abstraction and Vercel AI Gateway or another selected cloud gateway.
- Add per-user quotas, usage metering, rate limits, retention controls, and prompt/data privacy safeguards.
- Add RAG over approved course materials.
- Add WebXR/Three.js browser experience and a separate Unity client.

## Architecture and migration notes

- Keep the modular monolith for now; do not split into microservices before the product boundaries and load justify it.
- Keep Neon HTTP/Drizzle for short one-shot queries. Use a direct database connection for schema migration operations. Interactive transactions require a compatible session/WebSocket or pooled TCP approach; do not assume HTTP transactions work.
- Use additive, reviewed migrations. The production schema has been applied directly in earlier setup steps; before adopting `drizzle-kit migrate` as the sole deployment mechanism, reconcile the complete migration history and snapshots against the live database.
- The current migration journal has entries for migrations 0000–0002. The repository still lacks the full generated snapshot chain.
- The public course detail page currently displays course-level labels and estimated duration as static copy; these should be derived from actual course metadata and lesson durations.
- The README now describes the root `src/` app structure. The existing `pnpm-workspace.yaml` is not currently needed for this single-package app and should be removed or replaced with a real workspace when packages are introduced.

## Skill and documentation references consulted

- Vercel React Best Practices: async waterfall elimination, server-side authorization, bundle and rendering performance, accessible interactive components.
- Vercel Full-Story Verification: test browser → API → database → rendered response, not just compilation.
- Vercel Deployments & CI/CD: verify project/commit/target, release tested builds, inspect build/runtime logs.
- Vercel AI SDK and AI Gateway: provider abstraction, streaming, model routing, usage observability, quotas and fallbacks.
- Neon Postgres: pooled vs direct connections, migration workflow, branch safety and query diagnostics.
- Neon Auth: managed Better Auth, trusted origins, email verification and production SMTP.
- Neon Object Storage: S3-compatible private/public buckets and branch-aware file storage for future lesson assets.
- Official current references: [Drizzle + Neon](https://orm.drizzle.team/docs/connect-neon), [Neon email OTP](https://neon.com/docs/auth/guides/plugins/email-otp), [Next.js backend-for-frontend security](https://nextjs.org/docs/app/guides/backend-for-frontend), [Vercel AI SDK Next.js](https://ai-sdk.dev/docs/getting-started/nextjs-app-router).

## Deployment note

A later deployment is triggered by each commit. Do not treat a successful build as proof of browser sign-in, database-backed user journeys, or email delivery. Report these separately until they are tested.
