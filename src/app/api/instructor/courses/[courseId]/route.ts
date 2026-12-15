import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, courses } from "@/db/schema";
import { canManageCourse, getActor } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { courseId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(courseId)) return NextResponse.json({ error: "Invalid course id" }, { status: 400 });
  if (!await canManageCourse(actor.id, actor.roles, courseId)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: { title?: string; description?: string; status?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const patch: { title?: string; description?: string | null; status?: "draft" | "published" | "archived"; updatedAt: Date } = { updatedAt: new Date() };
  if (body.title !== undefined) {
    const title = body.title.trim();
    if (!title || title.length > 240) return NextResponse.json({ error: "Invalid title" }, { status: 400 });
    patch.title = title;
  }
  if (body.description !== undefined) patch.description = body.description.trim().slice(0, 10000) || null;
  if (body.status !== undefined) {
    if (!["draft", "published", "archived"].includes(body.status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    patch.status = body.status as "draft" | "published" | "archived";
  }
  const [course] = await db.update(courses).set(patch).where(eq(courses.id, courseId))
    .returning({ id: courses.id, title: courses.title, status: courses.status });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  await db.insert(auditLogs).values({ actorUserId: actor.id, action: "course.updated", resourceType: "course", resourceId: courseId });
  return NextResponse.json({ course });
}
