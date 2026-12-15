import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, courseModules, enrollments, lessonProgress, lessons } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { lessonId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(lessonId)) return NextResponse.json({ error: "Invalid lesson id" }, { status: 400 });

  let body: { completed?: boolean; lastPositionSeconds?: number };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (typeof body.completed !== "boolean") return NextResponse.json({ error: "completed must be a boolean" }, { status: 400 });
  const lastPositionSeconds = body.lastPositionSeconds ?? 0;
  if (!Number.isInteger(lastPositionSeconds) || lastPositionSeconds < 0 || lastPositionSeconds > 86400) {
    return NextResponse.json({ error: "Invalid playback position" }, { status: 400 });
  }

  const [access] = await db.select({ enrollmentId: enrollments.id, lessonId: lessons.id })
    .from(lessons)
    .innerJoin(courseModules, eq(courseModules.id, lessons.moduleId))
    .innerJoin(enrollments, and(
      eq(enrollments.courseId, courseModules.courseId),
      eq(enrollments.userId, actor.id),
      inArray(enrollments.status, ["active", "completed"])
    ))
    .where(eq(lessons.id, lessonId))
    .limit(1);
  if (!access) return NextResponse.json({ error: "An active course enrollment is required." }, { status: 403 });

  await db.insert(lessonProgress).values({
    enrollmentId: access.enrollmentId,
    lessonId: access.lessonId,
    completed: body.completed,
    lastPositionSeconds,
    completedAt: body.completed ? new Date() : null,
    updatedAt: new Date()
  }).onConflictDoUpdate({
    target: [lessonProgress.enrollmentId, lessonProgress.lessonId],
    set: {
      completed: body.completed,
      lastPositionSeconds,
      completedAt: body.completed ? new Date() : null,
      updatedAt: new Date()
    }
  });

  if (body.completed) {
    await db.insert(auditLogs).values({
      actorUserId: actor.id,
      action: "lesson.completed",
      resourceType: "lesson",
      resourceId: lessonId
    });
  }
  return NextResponse.json({ status: "saved", completed: body.completed });
}
