import {
  pgTable, pgEnum, uuid, varchar, text, timestamp, integer,
  boolean, uniqueIndex, index, primaryKey
} from "drizzle-orm/pg-core";

export const courseStatus = pgEnum("course_status", ["draft", "published", "archived"]);
export const courseLevel = pgEnum("course_level", ["beginner", "intermediate", "advanced"]);
export const enrollmentStatus = pgEnum("enrollment_status", ["active", "completed", "cancelled"]);
export const appRole = pgEnum("app_role", ["learner", "instructor", "admin"]);

export const appUsers = pgTable("app_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  authUserId: varchar("auth_user_id", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  displayName: varchar("display_name", { length: 120 }),
  locale: varchar("locale", { length: 8 }).notNull().default("en"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("app_users_auth_user_id_uq").on(table.authUserId),
  uniqueIndex("app_users_email_uq").on(table.email)
]);

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description"),
  language: varchar("language", { length: 8 }).notNull().default("en"),
  level: courseLevel("level").notNull().default("beginner"),
  status: courseStatus("status").notNull().default("draft"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("courses_slug_language_uq").on(table.slug, table.language),
  index("courses_status_idx").on(table.status)
]);

export const courseModules = pgTable("course_modules", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description"),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [index("course_modules_course_position_idx").on(table.courseId, table.position)]);

export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  moduleId: uuid("module_id").notNull().references(() => courseModules.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 240 }).notNull(),
  content: text("content"),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  position: integer("position").notNull().default(0),
  isPreview: boolean("is_preview").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [index("lessons_module_position_idx").on(table.moduleId, table.position)]);

export const enrollments = pgTable("enrollments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => appUsers.id, { onDelete: "cascade" }),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  status: enrollmentStatus("status").notNull().default("active"),
  enrolledAt: timestamp("enrolled_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true })
}, (table) => [
  uniqueIndex("enrollments_user_course_uq").on(table.userId, table.courseId),
  index("enrollments_course_idx").on(table.courseId)
]);

export const lessonProgress = pgTable("lesson_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  enrollmentId: uuid("enrollment_id").notNull().references(() => enrollments.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  completed: boolean("completed").notNull().default(false),
  lastPositionSeconds: integer("last_position_seconds").notNull().default(0),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("lesson_progress_enrollment_lesson_uq").on(table.enrollmentId, table.lessonId),
  index("lesson_progress_enrollment_idx").on(table.enrollmentId)
]);

export const certificates = pgTable("certificates", {
  id: uuid("id").defaultRandom().primaryKey(),
  publicId: varchar("public_id", { length: 32 }).notNull(),
  userId: uuid("user_id").notNull().references(() => appUsers.id, { onDelete: "restrict" }),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "restrict" }),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  revokedAt: timestamp("revoked_at", { withTimezone: true })
}, (table) => [
  uniqueIndex("certificates_public_id_uq").on(table.publicId),
  index("certificates_user_idx").on(table.userId)
]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorUserId: uuid("actor_user_id").references(() => appUsers.id, { onDelete: "set null" }),
  action: varchar("action", { length: 120 }).notNull(),
  resourceType: varchar("resource_type", { length: 80 }).notNull(),
  resourceId: varchar("resource_id", { length: 160 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [index("audit_logs_created_at_idx").on(table.createdAt)]);


export const appUserRoles = pgTable("app_user_roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => appUsers.id, { onDelete: "cascade" }),
  role: appRole("role").notNull().default("learner"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [uniqueIndex("app_user_roles_user_role_uq").on(table.userId, table.role), index("app_user_roles_role_idx").on(table.role)]);

export const courseInstructors = pgTable("course_instructors", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => appUsers.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [uniqueIndex("course_instructors_course_user_uq").on(table.courseId, table.userId), index("course_instructors_user_idx").on(table.userId)]);


/**
 * Atomic, bounded AI request counters. One row per scope is reused as each
 * time window advances, so the table does not grow with every request.
 */
export const aiUsageCounters = pgTable("ai_usage_counters", {
  scope: varchar("scope", { length: 200 }).notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  requestCount: integer("request_count").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  primaryKey({ columns: [table.scope] }),
  index("ai_usage_counters_window_idx").on(table.windowStart)
]);
