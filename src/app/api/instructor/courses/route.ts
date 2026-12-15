import { NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs, courseInstructors, courses } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!actor.roles.some(role => role === "admin" || role === "instructor")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: { title?: string; slug?: string; description?: string; language?: string; level?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const title = body.title?.trim();
  const slug = body.slug?.trim().toLowerCase();
  const language = body.language;
  const level = body.level ?? "beginner";
  if (!title || title.length > 240 || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160 ||
      !["en", "tr"].includes(language ?? "") || !["beginner", "intermediate", "advanced"].includes(level)) {
    return NextResponse.json({ error: "Please provide a valid title, slug, language and level." }, { status: 400 });
  }

  try {
    const [course] = await db.insert(courses).values({
      title, slug, description: body.description?.trim().slice(0, 10000) || null,
      language: language!, level: level as "beginner" | "intermediate" | "advanced", status: "draft"
    }).returning({ id: courses.id, title: courses.title, slug: courses.slug, status: courses.status });
    if (actor.roles.includes("instructor") && !actor.roles.includes("admin")) {
      await db.insert(courseInstructors).values({ courseId: course.id, userId: actor.id }).onConflictDoNothing();
    }
    await db.insert(auditLogs).values({ actorUserId: actor.id, action: "course.created", resourceType: "course", resourceId: course.id });
    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "23505") {
      return NextResponse.json({ error: "This slug is already used for the selected language." }, { status: 409 });
    }
    throw error;
  }
}
