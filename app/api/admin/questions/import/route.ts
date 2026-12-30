import { NextRequest, NextResponse } from "next/server";
import { parse } from "csv-parse/sync";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const rowSchema = z.object({
  content_code: z.string().min(3).max(80),
  exam_code: z.enum(["JAMB", "WAEC", "NECO", "GCE", "POST_UTME"]),
  subject_slug: z.string().min(2).max(80),
  topic_slug: z.string().min(2).max(100),
  prompt: z.string().min(10).max(2000),
  option_A: z.string().min(1).max(500),
  option_B: z.string().min(1).max(500),
  option_C: z.string().min(1).max(500),
  option_D: z.string().min(1).max(500),
  correct_option: z.enum(["A", "B", "C", "D"]),
  explanation: z.string().min(8).max(1500),
  difficulty: z.enum(["easy", "medium", "hard"]),
  year: z.string().optional().default(""),
  source_title: z.string().min(2).max(200),
  source_type: z.enum(["original", "licensed", "open_license", "public_reference", "unverified"]),
  rights_status: z.enum(["pending", "verified", "rejected"]),
  licence_name: z.string().optional().default(""),
  attribution_text: z.string().optional().default(""),
  source_url: z.string().optional().default(""),
  permission_reference: z.string().optional().default(""),
  allows_offline: z.string().optional().default("false"),
});

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.app_metadata?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a CSV file." }, { status: 400 });
  if (!file.name.toLowerCase().endsWith(".csv") || file.size > 2 * 1024 * 1024) {
    return NextResponse.json({ error: "Upload a CSV file smaller than 2 MB." }, { status: 400 });
  }

  let rows: Record<string, string>[];
  try {
    rows = parse(await file.text(), { columns: true, skip_empty_lines: true, bom: true, trim: true, relax_column_count: false, max_record_size: 12_000 }) as Record<string, string>[];
  } catch {
    return NextResponse.json({ error: "The CSV could not be read. Check its headers and quotation marks." }, { status: 400 });
  }
  if (rows.length < 1 || rows.length > 500) return NextResponse.json({ error: "A batch must contain between 1 and 500 questions." }, { status: 400 });

  const stagedRows = rows.map((raw, index) => {
    const parsed = rowSchema.safeParse(raw);
    const errors = parsed.success ? [] : parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    if (parsed.success) {
      const row = parsed.data;
      if (row.rights_status !== "verified") errors.push("Source rights must be verified before publication.");
      if (row.source_type !== "original" && !row.licence_name && !row.permission_reference) errors.push("Add a licence name or permission reference for third-party content.");
      if (row.source_type === "original" && row.rights_status !== "verified") errors.push("Original content must be assigned and reviewed before publication.");
      if (row.year && (!/^\d{4}$/.test(row.year) || Number(row.year) < 1950 || Number(row.year) > new Date().getFullYear() + 1)) errors.push("Year must be a valid four-digit year.");
      if (row.source_url && !/^https:\/\//i.test(row.source_url)) errors.push("Source URL must use HTTPS.");
    }
    return {
      row_number: index + 2,
      payload: raw,
      validation_errors: errors,
      status: "staged" as const,
    };
  });

  const validRows = stagedRows.filter((row) => row.validation_errors.length === 0).length;
  const { data: batch, error: batchError } = await supabase.from("question_import_batches").insert({
    uploaded_by: user.id,
    original_file_name: file.name.replace(/[\\/]/g, "_").slice(0, 180),
    status: "staged",
    total_rows: stagedRows.length,
    valid_rows: validRows,
    invalid_rows: stagedRows.length - validRows,
  }).select("id").single();
  if (batchError || !batch) return NextResponse.json({ error: "Could not create the import batch." }, { status: 500 });

  for (let offset = 0; offset < stagedRows.length; offset += 100) {
    const { error } = await supabase.from("question_import_rows").insert(stagedRows.slice(offset, offset + 100).map((row) => ({ ...row, batch_id: batch.id })));
    if (error) return NextResponse.json({ error: "Batch created, but some rows could not be staged. Contact an administrator before retrying." }, { status: 500 });
  }

  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "question_csv_staged", entity_type: "question_import_batch", entity_id: batch.id, metadata: { total_rows: stagedRows.length, valid_rows: validRows, invalid_rows: stagedRows.length - validRows } });
  return NextResponse.json({ batchId: batch.id, totalRows: stagedRows.length, validRows, invalidRows: stagedRows.length - validRows });
}
