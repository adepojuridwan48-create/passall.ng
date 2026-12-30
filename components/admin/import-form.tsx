"use client";

import { useState } from "react";

export function ImportForm() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage("");
    if (!file) { setError("Choose a CSV file first."); return; }
    const form = new FormData(); form.set("file", file);
    setBusy(true);
    try {
      const response = await fetch("/api/admin/questions/import", { method: "POST", body: form });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Import failed.");
      setMessage(`Batch ${payload.batchId} staged: ${payload.validRows} valid rows, ${payload.invalidRows} requiring attention.`);
      setFile(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Import failed. Try again.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="panel" style={{ display: "grid", gap: 12 }}>
    <div><strong>Import question CSV</strong><p className="muted" style={{ fontSize: ".82rem", lineHeight: 1.45 }}>Uploads are staged for review. A CSV row is not published automatically; content rights and answer quality must be checked first.</p></div>
    <label htmlFor="question-csv" className="secondary-btn" style={{ justifyContent: "flex-start" }}>Choose CSV (max 2 MB, 500 rows)</label>
    <input id="question-csv" type="file" accept=".csv,text/csv" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
    {file && <p className="muted" style={{ fontSize: ".8rem" }}>Selected: {file.name}</p>}
    {error && <p role="alert" style={{ color: "#a23f30", fontSize: ".85rem" }}>{error}</p>}
    {message && <p role="status" style={{ color: "#126b4f", fontSize: ".85rem" }}>{message}</p>}
    <button className="primary-btn" type="submit" disabled={busy}>{busy ? "Staging…" : "Upload for review"}</button>
  </form>;
}
