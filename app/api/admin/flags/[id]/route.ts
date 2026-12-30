import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const statusSchema = z.object({ status: z.enum(["reviewing", "resolved", "dismissed"]) });

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !["admin", "reviewer"].includes(String(user.app_metadata?.role))) {
    return NextResponse.json({ error: "Reviewer access required." }, { status: 403 });
  }
  const { id } = await context.params;
  const parsed = z.string().uuid().safeParse(id);
  if (!parsed.success) return NextResponse.json({ error: "Invalid flag ID." }, { status: 400 });
  const body = await request.json().catch(() => null);
  const status = statusSchema.safeParse(body);
  if (!status.success) return NextResponse.json({ error: "Invalid review status." }, { status: 400 });

  const { data, error } = await supabase.from("content_flags").update({
    status: status.data.status,
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString(),
  }).eq("id", id).select("id,status").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not update this report." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "content_flag_reviewed", entity_type: "content_flag", entity_id: id, metadata: { status: status.data.status } });
  return NextResponse.json({ flag: data });
}
