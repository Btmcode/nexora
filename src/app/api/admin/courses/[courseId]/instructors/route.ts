import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, auditLogs, courseInstructors, appUserRoles, courses } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!actor.roles.includes("admin")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { courseId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(courseId)) return NextResponse.json({ error: "Invalid course id" }, { status: 400 });
  const [course] = await db.select({ id: courses.id }).from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  let body: { userId?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const userId = body.userId;
  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId)) return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  const [user] = await db.select({ id: appUsers.id }).from(appUsers).where(eq(appUsers.id, userId)).limit(1);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  await db.insert(appUserRoles).values({ userId, role: "instructor" }).onConflictDoNothing();
  await db.insert(courseInstructors).values({ courseId, userId }).onConflictDoNothing();
  await db.insert(auditLogs).values({ actorUserId: actor.id, action: "course.instructor_assigned", resourceType: "course", resourceId: courseId });
  return NextResponse.json({ status: "instructor_assigned" }, { status: 200 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!actor.roles.includes("admin")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { courseId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(courseId)) return NextResponse.json({ error: "Invalid course id" }, { status: 400 });
  const [course] = await db.select({ id: courses.id }).from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  let body: { userId?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!body.userId || !/^[0-9a-f-]{36}$/i.test(body.userId)) return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  await db.delete(courseInstructors).where(and(eq(courseInstructors.courseId, courseId), eq(courseInstructors.userId, body.userId)));
  await db.insert(auditLogs).values({ actorUserId: actor.id, action: "course.instructor_unassigned", resourceType: "course", resourceId: courseId });
  return NextResponse.json({ status: "instructor_unassigned" }, { status: 200 });
}
