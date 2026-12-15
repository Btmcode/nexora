CREATE TYPE "public"."course_status" AS ENUM ('draft', 'published', 'archived');
CREATE TYPE "public"."course_level" AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE "public"."enrollment_status" AS ENUM ('active', 'completed', 'cancelled');

CREATE TABLE "app_users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" varchar(320) NOT NULL,
  "display_name" varchar(120),
  "locale" varchar(8) DEFAULT 'en' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "app_users_email_uq" ON "app_users" USING btree ("email");

CREATE TABLE "courses" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" varchar(160) NOT NULL,
  "title" varchar(240) NOT NULL,
  "description" text,
  "language" varchar(8) DEFAULT 'en' NOT NULL,
  "level" "course_level" DEFAULT 'beginner' NOT NULL,
  "status" "course_status" DEFAULT 'draft' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "courses_slug_language_uq" ON "courses" USING btree ("slug", "language");
CREATE INDEX "courses_status_idx" ON "courses" USING btree ("status");

CREATE TABLE "course_modules" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "course_id" uuid NOT NULL REFERENCES "courses"("id") ON DELETE cascade,
  "title" varchar(240) NOT NULL,
  "description" text,
  "position" integer DEFAULT 0 NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX "course_modules_course_position_idx" ON "course_modules" USING btree ("course_id", "position");

CREATE TABLE "lessons" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "module_id" uuid NOT NULL REFERENCES "course_modules"("id") ON DELETE cascade,
  "title" varchar(240) NOT NULL,
  "content" text,
  "duration_minutes" integer DEFAULT 0 NOT NULL,
  "position" integer DEFAULT 0 NOT NULL,
  "is_preview" boolean DEFAULT false NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX "lessons_module_position_idx" ON "lessons" USING btree ("module_id", "position");

CREATE TABLE "enrollments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "app_users"("id") ON DELETE cascade,
  "course_id" uuid NOT NULL REFERENCES "courses"("id") ON DELETE cascade,
  "status" "enrollment_status" DEFAULT 'active' NOT NULL,
  "enrolled_at" timestamptz DEFAULT now() NOT NULL,
  "completed_at" timestamptz
);
CREATE UNIQUE INDEX "enrollments_user_course_uq" ON "enrollments" USING btree ("user_id", "course_id");
CREATE INDEX "enrollments_course_idx" ON "enrollments" USING btree ("course_id");

CREATE TABLE "lesson_progress" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "enrollment_id" uuid NOT NULL REFERENCES "enrollments"("id") ON DELETE cascade,
  "lesson_id" uuid NOT NULL REFERENCES "lessons"("id") ON DELETE cascade,
  "completed" boolean DEFAULT false NOT NULL,
  "last_position_seconds" integer DEFAULT 0 NOT NULL,
  "completed_at" timestamptz,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "lesson_progress_enrollment_lesson_uq" ON "lesson_progress" USING btree ("enrollment_id", "lesson_id");
CREATE INDEX "lesson_progress_enrollment_idx" ON "lesson_progress" USING btree ("enrollment_id");

CREATE TABLE "certificates" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "public_id" varchar(32) NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "app_users"("id") ON DELETE restrict,
  "course_id" uuid NOT NULL REFERENCES "courses"("id") ON DELETE restrict,
  "issued_at" timestamptz DEFAULT now() NOT NULL,
  "revoked_at" timestamptz
);
CREATE UNIQUE INDEX "certificates_public_id_uq" ON "certificates" USING btree ("public_id");
CREATE INDEX "certificates_user_idx" ON "certificates" USING btree ("user_id");

CREATE TABLE "audit_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "actor_user_id" uuid REFERENCES "app_users"("id") ON DELETE set null,
  "action" varchar(120) NOT NULL,
  "resource_type" varchar(80) NOT NULL,
  "resource_id" varchar(160),
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");
