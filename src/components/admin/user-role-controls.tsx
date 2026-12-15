"use client";
import { useState } from "react";

export function UserRoleControls({ userId, roles }: { userId: string; roles: string[] }) {
  const [current, setCurrent] = useState(roles);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function toggle(role: "instructor" | "admin") {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/users/${userId}/roles`, {
        method: current.includes(role) ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update role");
      setCurrent(previous => current.includes(role) ? previous.filter(item => item !== role) : [...previous, role]);
      setMessage("Updated");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Update failed"); }
    finally { setBusy(false); }
  }
  return <div className="flex flex-wrap items-center gap-2">
    {(["instructor", "admin"] as const).map(role => <button key={role} type="button" disabled={busy} onClick={() => void toggle(role)} className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200 disabled:opacity-50">{current.includes(role) ? "Remove" : "Grant"} {role}</button>)}
    <span aria-live="polite" className="text-xs text-slate-500">{message}</span>
  </div>;
}
