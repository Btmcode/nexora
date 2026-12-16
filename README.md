# NEXORA

**An open-source, multilingual learning platform for the next generation of digital education.**

NEXORA is being built as a modular learning environment that combines structured online courses, AI-assisted learning, community collaboration, and immersive virtual-campus experiences.

> **Project status:** Early development / foundation stage. NEXORA is not an accredited university and does not currently award academic degrees. Any future certificates will be private course-completion credentials unless separately accredited by the relevant authority.

## Vision

- Deliver accessible learning experiences in English and Turkish first.
- Support courses, lessons, assessments, learner progress, and private completion certificates.
- Add AI learning assistants through provider-independent integrations.
- Explore immersive learning through WebXR / Three.js and a separate Unity client.
- Build in public with contributors and transparent governance.

## Technology

- Next.js App Router + TypeScript
- Tailwind CSS
- Neon PostgreSQL (EU Central) + Drizzle ORM
- Neon Managed Auth (Better Auth)
- Vercel production deployment
- Vercel deployment
- WebXR / Three.js (planned)
- Unity client (planned)

## Getting started

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000 (redirects to `/en`). The Turkish landing page is available at `/tr`. Sign-up and sign-in are available at `/auth/sign-up` and `/auth/sign-in`.

For checks, run `npm test`, `npm run typecheck`, and `npm run build`. The Neon connection is configured through `DATABASE_URL`; Managed Auth uses `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET`. Copy these from the Neon project / deployment configuration into `.env.local`; never commit `.env.local. The current foundation includes basic course authoring, module/lesson creation, instructor assignments, and role-aware admin UI. Email verification, account recovery, student lesson delivery/progress, assessments, AI tutor, payments, and VR are not yet production-ready.

## Project structure

```
src/app/           Next.js App Router application
src/components/    Shared UI components
src/db/            Drizzle schema and database client
src/lib/           Server-side application services
docs/              Architecture and project documentation
```

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

## Security

Do not report vulnerabilities in public issues. Follow [SECURITY.md](SECURITY.md).

## License

The project is intended to use the GNU Affero General Public License v3.0 (AGPL-3.0). See [LICENSE](LICENSE).

## Roadmap

See [ROADMAP.md](ROADMAP.md).
