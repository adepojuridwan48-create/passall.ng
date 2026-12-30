import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ImportForm } from "@/components/admin/import-form";
import { FlagActions } from "@/components/admin/flag-actions";

export default async function AdminQuestionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin/questions");
  if (!(["admin", "reviewer"].includes(String(user.app_metadata?.role)))) redirect("/");

  const { data: flags } = await supabase.from("content_flags").select("id, reason, details, status, created_at, questions(prompt, content_code)").eq("status", "open").order("created_at", { ascending: false }).limit(25);

  return <main className="app-shell" style={{ padding: 20 }}>
    <header className="topbar" style={{ padding: "0 0 20px" }}><Link href="/" className="brand">PassAll<span>.ng</span></Link><span className="pill">Admin CMS</span></header>
    <h1 style={{ fontSize: "1.7rem", letterSpacing: "-.04em" }}>Question operations</h1>
    <p className="muted" style={{ lineHeight: 1.5 }}>Only assigned content reviewers can access this area. Uploads are staged, not auto-published.</p>
    {user.app_metadata?.role === "admin" ? <ImportForm /> : <div className="panel"><strong>Reviewer access</strong><p className="muted">A content administrator must stage CSV imports. Reviewers can inspect and resolve question flags.</p></div>}
    <section style={{ marginTop: 24 }}>
      <h2 style={{ fontSize: "1.1rem" }}>Open learner flags</h2>
      {!flags?.length ? <div className="panel"><p className="muted">No open reports. New reports will appear here.</p></div> : <div style={{ display: "grid", gap: 10 }}>{flags.map((flag) => <div className="panel" key={flag.id}><span className="pill">{flag.reason.replaceAll("_", " ")}</span><p style={{ fontWeight: 800, lineHeight: 1.4 }}>{(flag.questions as { prompt?: string; content_code?: string } | null)?.prompt ?? "Question unavailable"}</p>{flag.details && <p className="muted">{flag.details}</p>}<p className="muted" style={{ fontSize: ".72rem" }}>Question: {(flag.questions as { content_code?: string } | null)?.content_code ?? "unknown"}</p><FlagActions id={flag.id} /></div>)}</div>}
    </section>
  </main>;
}
