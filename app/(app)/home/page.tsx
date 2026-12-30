import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowRight, BookOpen, CalendarDays, ChartNoAxesCombined, Clock3, Flame, GraduationCap, Sparkles, Target, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

function currentLagosDate() { return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
function previousDate(date: string) { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, { data: stats }, { data: activity }] = await Promise.all([
    supabase.from("profiles").select("display_name,target_goal,daily_minutes,exam_id,exams(name)").eq("id", user.id).maybeSingle(),
    supabase.from("user_topic_stats").select("total_attempts,correct_attempts,topics(name)").eq("user_id", user.id),
    supabase.from("daily_activity").select("activity_date,sessions_completed,questions_answered,study_seconds").eq("user_id", user.id).order("activity_date", { ascending: false }).limit(35),
  ]);
  if (!profile?.exam_id) redirect("/onboarding");
  const total = (stats ?? []).reduce((sum, row) => sum + Number(row.total_attempts ?? 0), 0);
  const correct = (stats ?? []).reduce((sum, row) => sum + Number(row.correct_attempts ?? 0), 0);
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : null;
  const byDate = new Map((activity ?? []).map((row) => [String(row.activity_date), Number(row.sessions_completed)]));
  let streak = 0; let date = currentLagosDate();
  if (!byDate.has(date)) date = previousDate(date);
  while ((byDate.get(date) ?? 0) > 0 && streak < 365) { streak++; date = previousDate(date); }
  const weakTopic = [...(stats ?? [])].filter((row) => Number(row.total_attempts) >= 3).sort((a,b) => (Number(a.correct_attempts)/Number(a.total_attempts)) - (Number(b.correct_attempts)/Number(b.total_attempts)))[0];
  const examName = Array.isArray(profile.exams) ? profile.exams[0]?.name : (profile.exams as {name?:string} | null)?.name;
  const greeting = profile.display_name?.trim().split(/\s+/)[0] || "there";

  return <div className="content-stack">
    <section className="welcome-row"><div><p className="eyebrow">YOUR LEARNING SPACE</p><h1>Good day, {greeting}.</h1><p className="muted">A little progress today is worth showing up for.</p></div><span className="welcome-badge"><GraduationCap size={24}/></span></section>
    <section className="dashboard-hero"><div className="hero-text"><span className="hero-kicker"><Sparkles size={14}/> YOUR NEXT SMALL WIN</span><h2>Make today count,<br/>one step at a time.</h2><p>Your {examName ?? "exam"} preparation is set up. Build a steady rhythm with manageable study sessions.</p><Link href="/study" className="button button-lime">Open study space <ArrowRight size={16}/></Link></div><div className="hero-orbit"><div className="orbit-ring ring-a"/><div className="orbit-ring ring-b"/><div className="orbit-center"><BookOpen size={30}/></div><span className="orbit-star star-a">✦</span><span className="orbit-star star-b">✧</span></div></section>
    <section className="metric-grid">
      <article className="metric-card"><span className="metric-icon metric-orange"><Flame size={18}/></span><span className="metric-label">Study streak</span><strong>{streak} <small>{streak === 1 ? "day" : "days"}</small></strong><span className="metric-foot">{streak ? "You're building consistency" : "Your first session starts it"}</span></article>
      <article className="metric-card"><span className="metric-icon metric-green"><Target size={18}/></span><span className="metric-label">Accuracy</span><strong>{accuracy === null ? "—" : `${accuracy}%`}</strong><span className="metric-foot">{accuracy === null ? "Appears after your first practice" : `${total} recorded attempts`}</span></article>
      <article className="metric-card"><span className="metric-icon metric-blue"><Activity size={18}/></span><span className="metric-label">Questions tried</span><strong>{total}</strong><span className="metric-foot">Across your study sessions</span></article>
    </section>
    <section className="section-block"><div className="section-title"><div><p className="eyebrow">CHOOSE YOUR NEXT STEP</p><h2>How would you like to study?</h2></div></div><div className="mode-grid"><Link href="/study" className="mode-card"><span className="mode-icon mode-icon-green"><BookOpen size={21}/></span><span><strong>Study & learn</strong><small>Practise topics and understand answers.</small></span><ArrowRight size={18}/></Link><Link href="/exam" className="mode-card"><span className="mode-icon mode-icon-blue"><Clock3 size={21}/></span><span><strong>Exam practice</strong><small>Prepare with a timed test experience.</small></span><ArrowRight size={18}/></Link><Link href="/progress" className="mode-card"><span className="mode-icon mode-icon-gold"><ChartNoAxesCombined size={21}/></span><span><strong>My progress</strong><small>Review your learning patterns.</small></span><ArrowRight size={18}/></Link></div></section>
    <section className="dashboard-bottom-grid"><article className="panel insight-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR LEARNING INSIGHT</p><h2>One useful next step</h2></div><span className="small-round-icon"><Target size={18}/></span></div>{weakTopic ? <><p className="insight-topic">{(Array.isArray(weakTopic.topics) ? weakTopic.topics[0]?.name : (weakTopic.topics as {name?:string} | null)?.name) ?? "A topic to revisit"}</p><p className="muted">This topic has your lowest accuracy among topics with at least three attempts.</p><Link href="/panic" className="text-link">Review this topic <ArrowRight size={15}/></Link></> : <><p className="muted">Your topic map will become more useful after you complete a few study sessions.</p><Link href="/study" className="text-link">Explore the study space <ArrowRight size={15}/></Link></>}</article><article className="panel daily-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR STUDY ROUTINE</p><h2>Make it manageable</h2></div><span className="small-round-icon"><CalendarDays size={18}/></span></div><p className="daily-time">{profile.daily_minutes} minutes</p><p className="muted">Your preferred daily study time. You can change it whenever your routine changes.</p><Link href="/settings" className="text-link">Adjust study goal <ArrowRight size={15}/></Link></article></section>
    <p className="dashboard-note"><ShieldCheckIcon/> Your progress is private by default. You control what you share.</p>
  </div>;
}
function ShieldCheckIcon() { return <span className="note-shield">✓</span>; }
