# Database migration safety

NEXORA uses Drizzle migrations in `drizzle/`. Production schema changes must be reviewed and applied as versioned SQL migrations; never use `drizzle-kit push` against production.

## Current migration caveat

The current migration chain needs a baseline reconciliation before it is safe to apply to an existing database:

- `0000_initial.sql` creates the original application schema.
- `0001_auth_user_id.sql` adds the Neon Auth identity mapping.
- `0002_roles_and_instructors.sql` adds application roles and course instructor assignments.
- `0003_ai_usage_counters.sql` adds bounded AI usage counters.
- The current repository contains the migration journal but does not yet contain the matching Drizzle snapshot history. Do not run `drizzle-kit generate` or apply this chain to production until the baseline snapshots and the live Neon schema have been reconciled.

## Live Neon baseline observation (2026-12-16)

A read-only inspection of the configured Neon `nexora` database found the application tables already exist, but there is no `public.__drizzle_migrations` table and no `drizzle.__drizzle_migrations` table. The database currently has zero `app_users` rows. The `ai_usage_counters` table is not present yet.

This means the live database is not currently proven to have been created by the checked-in migration chain. In particular, `0000_initial.sql` uses non-idempotent `CREATE TYPE` and `CREATE TABLE` statements for tables that already exist. **Do not run the current chain against this live database.** First establish a baseline/squash strategy from the actual live schema, then test it on a disposable Neon branch. The missing migration tracking table must be reconciled deliberately; do not fabricate historical migration records without verifying each migration's effects.

## Identity migration rule

Every existing `app_users` row must be mapped to its verified Neon Auth user ID before `auth_user_id` can become NOT NULL. Migration 0001 intentionally fails with an explicit error if any row remains unmapped. Do not use an email address or application UUID as a guessed authentication identity.

For an existing database, first inspect the Neon Auth user records and `app_users` rows using a read-only query. Prepare and review an explicit mapping, validate that each auth ID belongs to the intended account, then apply the mapping in a separately reviewed transaction. Never delete or overwrite user records to make a migration pass.

## Required release procedure

1. Create a Neon branch or disposable database from the intended baseline.
2. Inspect the live schema, migration history table, row counts, and foreign-key relationships.
3. Reconcile the Drizzle snapshots and journal with the actual baseline; do not assume the SQL files alone prove the database state.
4. Test the complete migration sequence on the disposable branch, including a populated-user case and an empty-database case.
5. Verify row counts, identity mappings, indexes, constraints, and application reads after migration.
6. Back up / confirm restore capability before production changes.
7. Apply the reviewed migration once, then verify the recorded migration history and application health.

## Prohibited shortcuts

- No production `drizzle-kit push`.
- No guessed Neon Auth identity mappings.
- No destructive reset of production data to repair migration history.
- No migration execution merely because CI typecheck/build passes.

CI currently verifies installation, TypeScript, and the Next.js build. It does not connect to Neon or prove migration correctness.
