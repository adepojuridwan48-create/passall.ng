"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, LoaderCircle, Target, Timer } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Exam = { id: string; code: string; name: string };
type Subject = { id: string; slug: string; name: string };

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [examCode, setExamCode] = useState("JAMB");
  const [selected, setSelected] = useState<string[]>(["english-language", "mathematics", "biology", "chemistry"]);
  const [targetGoal, setTargetGoal] = useState("250 / 400");
  const [dailyMinutes, setDailyMinutes] = useState("10");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const [{ data: examRows, error: examError }, { data: subjectRows, error: subjectError }, { data: { user } }] = await Promise.all([
        supabase.from("exams").select("id,code,name").order("name"),
        supabase.from("subjects").select("id,slug,name").order("name"),
        supabase.auth.getUser(),
      ]);
      if (!active) return;
      if (examError || subjectError) setError("The study catalogue is not ready yet. Please try again later.");
      setExams((examRows ?? []) as Exam[]);
      setSubjects((subjectRows ?? []) as Subject[]);
      setDisplayName(String(user?.user_metadata?.display_name ?? user?.email?.split("@")[0] ?? "Learner").slice(0, 24));
      if (subjectRows?.length) setSelected((current) => current.filter((slug) => subjectRows.some((s) => s.slug === slug)));
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [supabase]);

  function toggle(slug: string) { setSelected((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (!displayName.trim() || displayName.trim().length < 2) { setError("Enter a display name with at least 2 characters."); return; }
    if (!selected.length) { setError("Choose at least one subject to continue."); return; }
    const exam = exams.find((item) => item.code === examCode);
    const chosenSubjects = subjects.filter((item) => selected.includes(item.slug));
    if (!exam || !chosenSubjects.length) { setError("The exam or subject catalogue is not ready. Please contact support."); return; }
    setSaving(true);
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) { setError("Your session has expired. Please sign in again."); setSaving(false); return; }
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: user.id, display_name: displayName.trim(), exam_id: exam.id,
      age_band: user.user_metadata?.age_band ?? null,
      target_goal: { label: targetGoal.trim() || null },
      daily_minutes: Number(dailyMinutes), timezone: "Africa/Lagos", onboarding_completed_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    });
    if (profileError) { setError(profileError.message.includes("duplicate") ? "That display name is already in use. Try another." : "We couldn't save your profile. Please try again."); setSaving(false); return; }
    const { error: clearError } = await supabase.from("user_subjects").delete().eq("user_id", user.id);
    if (clearError) { setError("Your profile was saved, but we couldn't update your subjects. Please try again."); setSaving(false); return; }
    const { error: subjectError } = await supabase.from("user_subjects").insert(chosenSubjects.map((subject, index) => ({ user_id: user.id, subject_id: subject.id, priority: index + 1 })));
    if (subjectError) { setError("Your profile was saved, but we couldn't save your subjects. Please try again."); setSaving(false); return; }
    router.replace("/home"); router.refresh();
  }

  return <div className="content-narrow">
    <div className="page-heading"><div><p className="eyebrow">Your study setup · 1 of 1</p><h1>Let's make this your space.</h1><p className="muted">A few details help PassAll organise your preparation. You can change them later.</p></div><span className="heading-icon"><Target size={22}/></span></div>
    <form className="panel form-panel" onSubmit={save}>
      <div className="form-section"><label className="field-label" htmlFor="displayName">What should we call you?</label><input className="input-control" id="displayName" value={displayName} onChange={(e)=>setDisplayName(e.target.value)} maxLength={24} required placeholder="Your display name"/><p className="field-note">Use a nickname if you prefer. Your email address is not shown on leaderboards.</p></div>
      <div className="form-section"><label className="field-label" htmlFor="exam">Which exam are you preparing for?</label><select className="input-control" id="exam" value={examCode} onChange={(e)=>setExamCode(e.target.value)}>{(exams.length ? exams : [{id:"",code:"JAMB",name:"JAMB UTME"},{id:"",code:"WAEC",name:"WAEC SSCE"}]).map((exam)=><option key={exam.code} value={exam.code}>{exam.name}</option>)}</select></div>
      <div className="form-section"><div className="field-label">Choose your subjects</div><p className="field-note">Select the subjects you want to focus on first.</p>{loading ? <div className="inline-loading"><LoaderCircle className="spin" size={17}/> Loading subjects…</div> : <div className="subject-picker">{subjects.map((subject)=><button type="button" key={subject.id} className={`subject-chip ${selected.includes(subject.slug) ? "selected" : ""}`} aria-pressed={selected.includes(subject.slug)} onClick={()=>toggle(subject.slug)}><span>{subject.name}</span>{selected.includes(subject.slug) && <Check size={15}/>}</button>)}</div>}</div>
      <div className="form-grid-two"><div className="form-section"><label className="field-label" htmlFor="targetGoal">Target score or result (optional)</label><input className="input-control" id="targetGoal" maxLength={40} value={targetGoal} onChange={(e)=>setTargetGoal(e.target.value)} placeholder="e.g. 250 / 400 or 6 credits"/><p className="field-note">Set a personal goal that fits your exam. It is not a prediction or guarantee.</p></div><div className="form-section"><label className="field-label" htmlFor="dailyMinutes"><Timer size={15}/> Daily study time</label><select className="input-control" id="dailyMinutes" value={dailyMinutes} onChange={(e)=>setDailyMinutes(e.target.value)}><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="20">20 minutes</option></select><p className="field-note">Start with something manageable.</p></div></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary button-full" type="submit" disabled={saving || loading || !subjects.length}>{saving ? <><LoaderCircle className="spin" size={17}/> Saving your setup…</> : <>Save study setup <ArrowRight size={17}/></>}</button>
    </form>
  </div>;
}
