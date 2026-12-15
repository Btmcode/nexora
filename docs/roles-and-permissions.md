# Roles and course authoring

## Roles

NEXORA stores application roles in `app_user_roles`:

- `learner`: default role for every authenticated account.
- `instructor`: can create draft courses and edit only courses assigned to them.
- `admin`: can manage all courses and grant/revoke roles or assign instructors.

Role checks are performed on the server. The browser cannot promote itself by sending a role field.

## First administrator bootstrap

Set `INITIAL_ADMIN_EMAIL` in the Vercel Production environment to the exact email address of the account that will administer NEXORA. Sign in once using that account; the server creates the `admin` role. After confirming the role exists in `app_user_roles`, remove the environment variable and redeploy. The role remains stored in PostgreSQL. Do not leave the bootstrap variable set permanently because it intentionally re-grants that role on sign-in.

## Admin API

All endpoints require an authenticated admin session and same-origin requests:

- `POST /api/admin/users/{userId}/roles` with `{"role":"instructor"}` or another supported role.
- `DELETE /api/admin/users/{userId}/roles` with `{"role":"instructor"}`.
- `POST /api/admin/courses/{courseId}/instructors` with `{"userId":"<app_users.id>"}`.
- `DELETE /api/admin/courses/{courseId}/instructors` with the same body.

The `userId` is the internal UUID from `app_users`, not the Neon Auth ID.

## Instructor workflow

- Open `/dashboard/instructor`.
- Create a course in draft state.
- Add modules with `POST /api/instructor/courses/{courseId}/modules`.
- Add lessons with `POST /api/instructor/modules/{moduleId}/lessons`.
- Update course metadata or change status with `PATCH /api/instructor/courses/{courseId}`.

New courses are drafts and do not appear in the public catalog until explicitly published. Each authoring action creates an `audit_logs` record.

## Database migration

Apply `drizzle/0002_roles_and_instructors.sql` once to the NEXORA database. This migration is additive and does not delete existing course or user data.
