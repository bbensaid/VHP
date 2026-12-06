/**
 * PATCH /api/admin/users
 * Change a user's role. Admin only.
 * Body: { userId: string; role: string }
 */
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { dbAdmin } from "@/lib/db/client";

const VALID_ROLES = ["free", "student", "subscriber", "professional", "advisory", "admin"] as const;
type ValidRole = typeof VALID_ROLES[number];

export async function PATCH(req: NextRequest) {
  try {
    await requireRole("admin", "/");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId, role } = await req.json() as { userId?: string; role?: string };

  if (!userId || !role) {
    return NextResponse.json({ error: "userId and role required" }, { status: 400 });
  }
  if (!VALID_ROLES.includes(role as ValidRole)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  // user_roles is UNIQUE(user_id, role), NOT unique on user_id: a user may hold
  // several rows and the app takes the highest. An upsert with
  // onConflict "user_id" is rejected by Postgres ("no unique or exclusion
  // constraint matching the ON CONFLICT specification"), which is what made
  // every change from this screen fail. The admin's choice is meant to be the
  // user's ONE role, so: keep or UPDATE a single row (an UPDATE fires the
  // role-change audit trigger), then delete every other row.
  const fail = (msg: string) => {
    console.error("[admin/users] role update error:", msg);
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
  };

  const { data: existing, error: readErr } = await dbAdmin
    .from("user_roles")
    .select("id,role")
    .eq("user_id", userId);
  if (readErr) return fail(readErr.message);

  const rows = (existing ?? []) as { id: string; role: string }[];
  let keepId = rows.find((r) => r.role === role)?.id;

  if (!keepId && rows.length > 0) {
    keepId = rows[0].id;
    const { error } = await dbAdmin.from("user_roles").update({ role }).eq("id", keepId);
    if (error) return fail(error.message);
  } else if (!keepId) {
    const { error } = await dbAdmin.from("user_roles").insert({ user_id: userId, role });
    if (error) return fail(error.message);
  }

  if (keepId) {
    const { error } = await dbAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .neq("id", keepId);
    if (error) return fail(error.message);
  }

  return NextResponse.json({ ok: true });
}
