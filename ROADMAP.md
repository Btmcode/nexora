# NEXORA Roadmap

This roadmap is directional and may change through community discussion.

## Foundation
- [x] Public repository and project identity
- [x] Initial bilingual-ready web foundation
- [ ] English / Turkish route localization
- [x] Basic GitHub CI typecheck/build workflow
- [ ] Automated unit, integration, and end-to-end tests
- [ ] Reproducible dependency lockfile
- [ ] Architecture decision records

## Learning core
- [x] Managed Auth foundation, sign-up / sign-in UI, and protected learner dashboard
- [ ] End-to-end authentication verification, email verification, and account recovery
- [x] Bilingual public course catalog, course details, and authenticated self-enrollment
- [x] Basic instructor course authoring, modules, and lessons
- [x] Basic enrolled learner workspace, protected lesson pages, and lesson completion tracking
- [ ] Progress tracking and assessments
- [x] Basic role-aware instructor and admin workflows
- [ ] Private course-completion credentials with verification and revocation

## Intelligence — AI-only instructor workforce
- [x] Product decision: all instructors and learner-support roles are AI agents
- [x] AI instructor and agent security architecture specification
- [ ] Provider-agnostic server-side model gateway
- [ ] Agent registry, typed tool contracts, and deterministic policy enforcement
- [ ] Usage ledger, per-user quotas, global spend caps, and kill switch
- [x] First enrolled-learner-only AI instructor API scaffold (single-turn, no tools; provider configuration required)
- [ ] First read-only AI course instructor grounded in published course content (provider integration, UI, tests, and production controls remain)
- [x] AI instructor kill switch and atomic per-user/global request ceilings (3/min, 30/day/user, 500/day/global); provider monetary spend cap still required
- [ ] Secure learner-scoped retrieval and prompt-injection red-team tests
- [ ] Narrow learning tools for progress, practice, and notes
- [ ] Assessment agent with deterministic grading and learner appeal path
- [ ] Bounded specialist-agent orchestration and audit controls
- [ ] Privacy, consent, retention, export, and deletion controls

## Immersive learning
- [ ] WebXR / Three.js virtual spaces
- [ ] Unity client prototype
- [ ] Shared identity and learning progress

## Launch readiness
- [ ] Threat modeling and security review
- [ ] Privacy and legal review for each launch market
- [ ] Accessibility and performance testing
- [ ] Production monitoring, backups, and incident response

NEXORA is not currently an accredited university and does not award academic degrees.
