"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function FlagActions({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function update(status: "reviewing" | "resolved" | "dismissed") {
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/flags/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Update failed.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Update failed.");
    } finally { setBusy(false); }
  }

  return <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
    <button className="secondary-btn" disabled={busy} onClick={() => update("reviewing")}>Reviewing</button>
    <button className="primary-btn" disabled={busy} onClick={() => update("resolved")}>Resolve</button>
    <button className="secondary-btn" disabled={busy} onClick={() => update("dismissed")}>Dismiss</button>
    {error && <p role="alert" style={{ color: "#a23f30", width: "100%", fontSize: ".8rem" }}>{error}</p>}
  </div>;
}
