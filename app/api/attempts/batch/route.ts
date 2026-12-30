import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const attemptSchema = z.object({
  clientAttemptId: z.string().uuid(),
  sessionId: z.string().uuid(),
  questionId: z.string().uuid(),
  selectedOption: z.string().min(1).max(2),
  elapsedMs: z.number().int().min(0).max(900_000),
});
const batchSchema = z.object({ attempts: z.array(attemptSchema).min(1).max(50) });

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Sign in to sync attempts." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = batchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid attempt batch." }, { status: 400 });

  const results = [];
  for (const attempt of parsed.data.attempts) {
    const { data, error } = await supabase.rpc("submit_attempt", {
      p_client_attempt_id: attempt.clientAttemptId,
      p_session_id: attempt.sessionId,
      p_question_id: attempt.questionId,
      p_selected_option: attempt.selectedOption,
      p_elapsed_ms: attempt.elapsedMs,
    });
    if (error) {
      results.push({ clientAttemptId: attempt.clientAttemptId, synced: false, error: "This answer could not be synced yet." });
    } else {
      results.push({ clientAttemptId: attempt.clientAttemptId, synced: true, result: data });
    }
  }
  return NextResponse.json({ results }, { headers: { "Cache-Control": "no-store" } });
}
