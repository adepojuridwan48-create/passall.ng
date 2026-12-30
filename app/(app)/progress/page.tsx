import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Activity, Award, ChartNoAxesCombined, Flame, Target } from "lucide-react";

export default async function ProgressPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: topics }, { data: activity }] = await Promise.all([
    supabase.from("user_topic_stats").select("total_attempts,correct_attempts,topics(name)").eq("user_id", user!.id).order("updated_at", { ascending: false }),
    supabase.from("daily_activity").select("activity_date,sessions_completed,questions_answered,study_seconds,coins_earned").eq("user_id", user!.id).order("activity_date", { ascending: false }).limit(14),
  ]);
  const totalAttempts = (topics ?? []).reduce((sum, row) => sum + Number(row.total_attempts ?? 0), 0);
  const correctAttempts = (topics ?? []).reduce((sum, row) => sum + Number(row.correct_attempts ?? 0), 0);
  const accuracy = totalAttempts ? Math.round((correctAttempts / totalAttempts) * 100) : null;
  const sessions = (activity ?? []).reduce((sum, row) => sum + Number(row.sessions_completed ?? 0), 0);
  return <div className="content-stack">
    <div className="page-heading"><div><p className="eyebrow">PROGRESS MODE</p><h1>Your progress, made clear.</h1><p className="muted">Understand your learning patterns and choose the next useful step.</p></div><span className="heading-icon"><ChartNoAxesCombined size={23}/></span></div>
    <section className="progress-summary"><div><p className="eyebrow eyebrow-light">YOUR ACCURACY</p><strong>{accuracy === null ? "—" : `${accuracy}%`}</strong><span>{totalAttempts ? `Based on ${totalAttempts} attempts` : "Your first practice session will start your learning record."}</span></div><div className="summary-orbit"><Target size={34}/></div></section>
    <section className="metric-grid progress-metrics"><article className="metric-card"><span className="metric-icon metric-orange"><Flame size={18}/></span><span className="metric-label">Sessions completed</span><strong>{sessions}</strong><span className="metric-foot">Last 14 days</span></article><article className="metric-card"><span className="metric-icon metric-blue"><Activity size={18}/></span><span className="metric-label">Questions attempted</span><strong>{totalAttempts}</strong><span className="metric-foot">Across all tracked topics</span></article><article className="metric-card"><span className="metric-icon metric-gold"><Award size={18}/></span><span className="metric-label">Topics practised</span><strong>{topics?.length ?? 0}</strong><span className="metric-foot">Your learning footprint</span></article></section>
    <section className="panel"><div className="panel-heading"><div><p className="eyebrow">WEAKNESS MAP</p><h2>Topics that need attention</h2></div><Target size={19}/></div>{!topics?.length ? <div className="empty-inline"><div className="empty-illustration small"><ChartNoAxesCombined size={23}/></div><strong>Your topic map is waiting for your first session.</strong><p className="muted">After you practise, PassAll will show your topic accuracy and highlight areas worth revisiting. A topic will only be labelled strong or weak after enough attempts.</p><Link href="/study" className="text-link">Explore study space <span>→</span></Link></div> : <div className="topic-list">{topics.map((topic, index)=>{const n=Number(topic.total_attempts); const a=n?Math.round(Number(topic.correct_attempts)/n*100):0; const name=Array.isArray(topic.topics)?topic.topics[0]?.name:(topic.topics as {name?:string}|null)?.name; return <div className="topic-row" key={`${name}-${index}`}><div className="topic-row-top"><strong>{name ?? "Topic"}</strong><span>{a}% · {n} attempts</span></div><div className="progress-track"><span style={{width:`${a}%`}}/></div></div>})}</div>}</section>
    <section className="panel"><div className="panel-heading"><div><p className="eyebrow">STUDY HISTORY</p><h2>Recent activity</h2></div></div>{!activity?.length ? <p className="muted">Your completed study sessions will appear here.</p> : <div className="activity-list">{activity.map((item)=><div className="activity-row" key={String(item.activity_date)}><span className="activity-date">{new Date(`${item.activity_date}T12:00:00`).toLocaleDateString("en-NG",{day:"numeric",month:"short"})}</span><span>{item.sessions_completed} sessions</span><span>{item.questions_answered} questions</span></div>)}</div>}</section>
  </div>;
}
