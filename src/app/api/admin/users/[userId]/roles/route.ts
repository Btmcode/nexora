import { NextResponse } from "next/server";
import { and, eq, exists, ne } from "drizzle-orm";
import { db } from "@/db";
import { appUserRoles, auditLogs, appUsers } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!actor.roles.includes("admin")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { userId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  let body: { role?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!["learner", "instructor", "admin"].includes(body.role ?? "")) return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  const [targetUser] = await db.select({ id: appUsers.id }).from(appUsers).where(eq(appUsers.id, userId)).limit(1);
  if (!targetUser) return NextResponse.json({ error: "User not found" }, { status: 404 });
  await db.insert(appUserRoles).values({ userId, role: body.role as "learner" | "instructor" | "admin" }).onConflictDoNothing();
  await db.insert(auditLogs).values({ actorUserId: actor.id, action: "user.role_granted", resourceType: "app_user", resourceId: userId });
  return NextResponse.json({ status: "role_granted" }, { status: 200 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!actor.roles.includes("admin")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { userId } = await params;
  let body: { role?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!["learner", "instructor", "admin"].includes(body.role ?? "")) return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  if (userId === actor.id && body.role === "admin") return NextResponse.json({ error: "You cannot revoke your own admin role." }, { status: 409 });
  if (body.role === "admin") {
    const anotherAdmin = db.select({ id: appUserRoles.id }).from(appUserRoles)
      .where(and(eq(appUserRoles.role, "admin"), ne(appUserRoles.userId, userId))).limit(1);
    const [remaining] = await db.select({ id: appUserRoles.id }).from(appUserRoles)
      .where(and(eq(appUserRoles.userId, userId), eq(appUserRoles.role, "admin"), exists(anotherAdmin))).limit(1);
    if (!remaining) return NextResponse.json({ error: "The last administrator cannot be removed." }, { status: 409 });
  }
  await db.delete(appUserRoles).where(and(eq(appUserRoles.userId, userId), eq(appUserRoles.role, body.role as "learner" | "instructor" | "admin")));
  await db.insert(auditLogs).values({ actorUserId: actor.id, action: "user.role_revoked", resourceType: "app_user", resourceId: userId });
  return NextResponse.json({ status: "role_revoked" }, { status: 200 });
}
