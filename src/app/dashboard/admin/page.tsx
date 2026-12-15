import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, appUserRoles, courses } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Console | NEXORA" };

export default async function AdminPage() {
  const actor = await getActor();
  if (!actor) redirect("/auth/sign-in?redirectTo=%2Fdashboard%2Fadmin");
  if (!actor.roles.includes("admin")) redirect("/dashboard");
  const users = await db.select({ id: appUsers.id, email: appUsers.email, displayName: appUsers.displayName, createdAt: appUsers.createdAt })
    .from(appUsers).orderBy(desc(appUsers.createdAt)).limit(100);
  const roles = await db.select({ userId: appUserRoles.userId, role: appUserRoles.role }).from(appUserRoles);
  const courseList = await db.select({ id: courses.id, title: courses.title, slug: courses.slug, status: courses.status }).from(courses).orderBy(asc(courses.title)).limit(100);
  const roleMap = new Map<string, string[]>();
  for (const row of roles) roleMap.set(row.userId, [...(roleMap.get(row.userId) ?? []), row.role]);
  return <main className="min-h-screen px-6 py-10"><div className="mx-auto max-w-6xl">
    <header className="flex items-center justify-between border-b border-white/10 pb-6"><Link href="/en" className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link><Link href="/dashboard" className="text-sm text-slate-400">← Dashboard</Link></header>
    <section className="py-12"><p className="text-xs font-bold tracking-[.22em] text-violet-300">PLATFORM CONTROL</p><h1 className="mt-3 font-[Manrope] text-4xl font-bold">Admin Console</h1><p className="mt-3 text-slate-400">Manage platform access and course instructors. Role changes are recorded in the audit log.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-3"><div className="glass rounded-2xl p-5"><p className="text-sm text-slate-400">Registered users</p><p className="mt-2 text-3xl font-bold">{users.length}</p></div><div className="glass rounded-2xl p-5"><p className="text-sm text-slate-400">Courses</p><p className="mt-2 text-3xl font-bold">{courseList.length}</p></div><div className="glass rounded-2xl p-5"><p className="text-sm text-slate-400">Your access</p><p className="mt-2 text-xl font-bold">Administrator</p></div></div>
      <h2 className="mt-12 text-2xl font-bold">User access</h2><div className="mt-4 space-y-3">{users.map(user => <article key={user.id} className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"><div><p className="font-semibold">{user.displayName || user.email}</p><p className="mt-1 text-xs text-slate-500">{user.email} · {user.id}</p><p className="mt-2 text-xs text-violet-300">{(roleMap.get(user.id) ?? ["learner"]).join(" · ")}</p></div><div className="flex flex-wrap gap-2">{(["instructor","admin"] as const).map(role => <form key={role} action={async () => { "use server"; const { getActor: getCurrent } = await import("@/lib/auth/authorization"); const { db: database } = await import("@/db"); const { appUserRoles: rolesTable, auditLogs: logs } = await import("@/db/schema"); const { eq: equals } = await import("drizzle-orm"); const current = await getCurrent(); if (!current?.roles.includes("admin")) return; if ((roleMap.get(user.id) ?? []).includes(role)) { await database.delete(rolesTable).where((await import("drizzle-orm")).and(equals(rolesTable.userId,user.id),equals(rolesTable.role,role))); await database.insert(logs).values({actorUserId:current.id,action:"user.role_revoked",resourceType:"app_user",resourceId:user.id}); } else { await database.insert(rolesTable).values({userId:user.id,role}).onConflictDoNothing(); await database.insert(logs).values({actorUserId:current.id,action:"user.role_granted",resourceType:"app_user",resourceId:user.id}); } }}><button className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200">{(roleMap.get(user.id) ?? []).includes(role) ? "Remove" : "Grant"} {role}</button></form>)}</div></article>)}</div>
      <h2 className="mt-12 text-2xl font-bold">Course instructor assignments</h2><div className="mt-4 space-y-3">{courseList.map(course => <article key={course.id} className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"><div><p className="font-semibold">{course.title}</p><p className="mt-1 text-xs text-slate-500">{course.slug} · {course.status}</p></div><Link href="/dashboard/instructor" className="text-xs text-violet-300 hover:text-violet-200">Open Course Studio →</Link></article>)}</div>
    </section>
  </div></main>;
}
