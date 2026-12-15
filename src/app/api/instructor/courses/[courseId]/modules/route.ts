import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, courseModules } from "@/db/schema";
import { canManageCourse, getActor } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { courseId } = await params;
  if (!await canManageCourse(actor.id, actor.roles, courseId)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  let body: { title?: string; description?: string; position?: number };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const title = body.title?.trim();
  if (!title || title.length > 240) return NextResponse.json({ error: "Invalid module title" }, { status: 400 });
  const position = Number.isInteger(body.position) && body.position! >= 0 ? body.position! : 0;
  const [module] = await db.insert(courseModules).values({
    courseId, title, description: body.description?.trim().slice(0, 5000) || null, position
  }).returning({ id: courseModules.id, title: courseModules.title, position: courseModules.position });
  await db.insert(auditLogs).values({ actorUserId: actor.id, action: "course.module_created", resourceType: "course_module", resourceId: module.id });
  return NextResponse.json({ module }, { status: 201 });
}
