import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const querySchema = z.object({
  exam: z.string().min(2).max(30).optional(),
  subject: z.string().uuid().optional(),
  topic: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(30).default(10),
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });

  const supabase = await createClient();
  let examId: string | undefined;
  if (parsed.data.exam) {
    const { data: exam, error: examError } = await supabase.from("exams").select("id").eq("code", parsed.data.exam.toUpperCase()).maybeSingle();
    if (examError) return NextResponse.json({ error: "Unable to resolve exam." }, { status: 500 });
    if (!exam) return NextResponse.json({ questions: [] });
    examId = exam.id;
  }

  let query = supabase.from("questions").select("id, content_code, prompt, options, difficulty, exam_id, subject_id, topic_id, year, question_sources(title, source_type, licence_name, attribution_text, source_url)").eq("status", "published").limit(parsed.data.limit);
  if (examId) query = query.eq("exam_id", examId);
  if (parsed.data.subject) query = query.eq("subject_id", parsed.data.subject);
  if (parsed.data.topic) query = query.eq("topic_id", parsed.data.topic);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Unable to load questions" }, { status: 500 });
  return NextResponse.json({ questions: data ?? [] }, { headers: { "Cache-Control": "private, max-age=60" } });
}
