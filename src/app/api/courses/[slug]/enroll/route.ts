import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db } from "@/db";
import { appUsers, courses, enrollments } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  let locale: string;
  try {
    const body = await request.json();
    locale = body.locale;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (locale !== "en" && locale !== "tr") {
    return NextResponse.json({ error: "Unsupported locale" }, { status: 400 });
  }

  const [course] = await db.select({ id: courses.id }).from(courses).where(and(
    eq(courses.slug, slug),
    eq(courses.language, locale),
    eq(courses.status, "published")
  )).limit(1);

  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });

  const [profile] = await db.select({ id: appUsers.id }).from(appUsers)
    .where(eq(appUsers.authUserId, session.user.id)).limit(1);

  const userId = profile?.id ?? (await db.insert(appUsers).values({
    authUserId: session.user.id,
    email: session.user.email,
    displayName: session.user.name,
    locale
  }).returning({ id: appUsers.id }))[0]?.id;

  if (!userId) return NextResponse.json({ error: "Profile could not be created" }, { status: 500 });

  await db.insert(enrollments).values({ userId, courseId: course.id }).onConflictDoNothing();

  return NextResponse.json({ status: "enrolled" }, { status: 200 });
}
