import "server-only";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db } from "@/db";
import { appUsers, appUserRoles } from "@/db/schema";

export async function getActor() {
  const { data: session } = await auth.getSession();
  if (!session?.user?.id || !session.user.email) return null;

  const [profile] = await db.insert(appUsers).values({
    authUserId: session.user.id,
    email: session.user.email,
    displayName: session.user.name,
    locale: "en"
  }).onConflictDoUpdate({
    target: appUsers.authUserId,
    set: { email: session.user.email, displayName: session.user.name, updatedAt: new Date() }
  }).returning({ id: appUsers.id, email: appUsers.email });

  if (!profile) return null;

  await db.insert(appUserRoles).values({ userId: profile.id, role: "learner" }).onConflictDoNothing();

  const initialAdminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  if (initialAdminEmail && profile.email.toLowerCase() === initialAdminEmail) {
    await db.insert(appUserRoles).values({ userId: profile.id, role: "admin" }).onConflictDoNothing();
  }

  const roles = await db.select({ role: appUserRoles.role }).from(appUserRoles)
    .where(eq(appUserRoles.userId, profile.id));
  return { id: profile.id, email: profile.email, name: session.user.name, roles: roles.map(item => item.role) };
}

export async function canManageCourse(userId: string, roles: string[], courseId: string) {
  if (roles.includes("admin")) return true;
  if (!roles.includes("instructor")) return false;
  const { courseInstructors } = await import("@/db/schema");
  const [assignment] = await db.select({ id: courseInstructors.id }).from(courseInstructors)
    .where(and(eq(courseInstructors.userId, userId), eq(courseInstructors.courseId, courseId))).limit(1);
  return Boolean(assignment);
}
