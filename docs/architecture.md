# Architecture

## Current shape

NEXORA starts as a modular monolith. The Next.js application owns the public web experience and server-side application endpoints. PostgreSQL is the source of truth for learning and account data.

```
Browser
  |
  v
Next.js App Router (Vercel)
  |-- localized public experience (/en, /tr)
  |-- server routes and future authenticated application modules
  |
  v
Neon PostgreSQL (EU Central)
  |-- learner profiles
  |-- courses, modules, lessons
  |-- enrollments and progress
  |-- certificates and audit events
```

## Technology decisions

- Next.js App Router and TypeScript for the web application.
- Tailwind CSS for responsive UI.
- Neon PostgreSQL for managed relational storage.
- Drizzle ORM for typed schema and queries.
- Vercel for hosting and deployment.
- AI provider abstraction will be added behind server-side interfaces; provider credentials must never reach the browser.
- WebXR / Three.js and Unity are separate immersive clients planned for later phases.

## Data boundaries

- The browser must never connect directly to PostgreSQL.
- Database access belongs in server-only modules and route handlers.
- Every learner-owned record must be authorized against the authenticated user on the server.
- Public certificate verification must expose only the minimum information needed to verify authenticity and revocation.
- Payment webhooks must be signature-verified and idempotent before they mutate entitlements.
- AI calls must be rate-limited and metered server-side.

## Initial data model

The first schema provides app users, courses, course modules, lessons, enrollments, lesson progress, private course-completion credentials, and audit logs.

Managed Better Auth now provides email/password sign-up, sign-in, session handling, and a protected learner dashboard. The first dashboard visit synchronizes the authenticated identity into the app_users profile table. A bilingual public course catalog supports course detail pages and authenticated self-enrollment. Basic instructor authoring, module/lesson creation, role administration, and course-instructor assignment are implemented. Basic enrolled learner workspace, enrollment-protected lesson content, and lesson completion tracking are implemented. Assessments, certificate issuance/verification, payments, AI conversations, and VR sessions remain future modules. These modules require automated tests and end-to-end verification before public production use.

## Localization

English and Turkish are the initial locales. Public pages are served at /en and /tr; / redirects to /en. User-generated course content must carry an explicit language value.

## Current authentication and authorization\n\nNeon Managed Auth provides email/password identity and sessions. The application mirrors authenticated identities into `app_users`, stores application roles in `app_user_roles`, and stores per-course instructor assignments in `course_instructors`. Every privileged route must independently resolve the session and verify roles server-side. The `INITIAL_ADMIN_EMAIL` bootstrap is intentionally not configured until the project owner chooses the first administrator.\n\n## Operational principles

- Keep secrets in Vercel environment variables or a dedicated secret manager.
- Keep local environment files out of Git.
- Add tests and authorization checks before exposing write endpoints.
- Use additive database migrations and review schema changes before production application.
- Do not describe NEXORA as an accredited university or claim academic degree authority. Credentials are private course-completion records unless an appropriate accreditation is obtained.