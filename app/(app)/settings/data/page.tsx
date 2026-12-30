"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, Send, ShieldCheck } from "lucide-react";

const requestTypes = [
  { value: "data_access", label: "Request a copy of my account data" },
  { value: "data_correction", label: "Request a correction to my data" },
  { value: "account_deletion", label: "Request account deletion" },
  { value: "privacy_question", label: "Ask a privacy question" },
] as const;

export default function DataRequestPage() {
  const [requestType, setRequestType] = useState<(typeof requestTypes)[number]["value"]>("data_access");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/account-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestType, details }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Your request could not be submitted.");
      setDone(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return <div className="content-stack"><div className="page-heading"><div><p className="eyebrow">ACCOUNT DATA</p><h1>Your data, your choices.</h1><p className="muted">Submit a request about the information connected to your PassAll account.</p></div><span className="heading-icon"><ShieldCheck size={23}/></span></div><Link href="/settings" className="text-link"><ArrowLeft size={15}/> Back to settings</Link>{done ? <section className="panel"><span className="success-mark"><ShieldCheck size={24}/></span><h2>Request received.</h2><p className="muted">Your request has been recorded. The PassAll team will review it through the account-support process. Account deletion is not performed automatically by this form.</p><Link href="/profile" className="button button-primary">Return to profile</Link></section> : <form className="panel form-panel" onSubmit={submit}><div className="form-section"><label className="field-label" htmlFor="requestType">What would you like to request?</label><select id="requestType" className="input-control" value={requestType} onChange={(e)=>setRequestType(e.target.value as typeof requestType)}>{requestTypes.map((item)=><option key={item.value} value={item.value}>{item.label}</option>)}</select></div><div className="form-section"><label className="field-label" htmlFor="details">Additional details (optional)</label><textarea id="details" className="input-control textarea-control" rows={5} maxLength={1200} value={details} onChange={(e)=>setDetails(e.target.value)} placeholder="Tell us what would help us identify or understand your request."/><small className="field-note">Do not include passwords or sensitive identity documents.</small></div><div className="notice notice-neutral"><ShieldCheck size={17}/><span>We verify account ownership before handling a request. This form does not immediately delete your data or change your account.</span></div>{error&&<p className="form-error" role="alert">{error}</p>}<button type="submit" className="button button-primary" disabled={busy}>{busy?<><LoaderCircle className="spin" size={16}/> Sending…</>:<>Submit request <Send size={16}/></>}</button></form>}</div>;
}
