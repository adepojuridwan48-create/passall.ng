import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  requestType: z.enum(["data_access", "data_correction", "account_deletion", "privacy_question"]),
  details: z.string().trim().max(1200).optional().default(""),
});

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to submit a data request." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Check the request type and details." }, { status: 400 });

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await supabase.from("account_requests").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
  if ((count ?? 0) >= 3) return NextResponse.json({ error: "You have reached the daily request limit. Please try again tomorrow." }, { status: 429 });

  const { error } = await supabase.from("account_requests").insert({
    user_id: user.id,
    request_type: parsed.data.requestType,
    details: parsed.data.details || null,
  });
  if (error) return NextResponse.json({ error: "We could not submit your request. Please try again." }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
