import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, courseModules, lessons } from "@/db/schema";
import { canManageCourse, getActor } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ moduleId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { moduleId } = await params;
  const [module] = await db.select({ id: courseModules.id, courseId: courseModules.courseId })
    .from(courseModules).where(eq(courseModules.id, moduleId)).limit(1);
  if (!module) return NextResponse.json({ error: "Module not found" }, { status: 404 });
  if (!await canManageCourse(actor.id, actor.roles, module.courseId)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  let body: { title?: string; content?: string; durationMinutes?: number; position?: number; isPreview?: boolean };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const title = body.title?.trim();
  if (!title || title.length > 240) return NextResponse.json({ error: "Invalid lesson title" }, { status: 400 });
  const durationMinutes = Number.isInteger(body.durationMinutes) ? Math.max(0, Math.min(1440, body.durationMinutes!)) : 0;
  const position = Number.isInteger(body.position) && body.position! >= 0 ? body.position! : 0;
  const [lesson] = await db.insert(lessons).values({
    moduleId, title, content: body.content?.slice(0, 50000) || null,
    durationMinutes, position, isPreview: body.isPreview === true
  }).returning({ id: lessons.id, title: lessons.title });
  await db.insert(auditLogs).values({ actorUserId: actor.id, action: "course.lesson_created", resourceType: "lesson", resourceId: lesson.id });
  return NextResponse.json({ lesson }, { status: 201 });
}
