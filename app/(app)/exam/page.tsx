"use client";
import { useState } from "react";
import { ClipboardCheck, Clock3, ListChecks, ShieldCheck, SlidersHorizontal } from "lucide-react";

const exams = ["JAMB UTME", "WAEC SSCE", "NECO SSCE", "GCE", "Post-UTME"];
const subjects = ["English Language", "Mathematics", "Biology", "Chemistry", "Physics", "Economics", "Government", "Literature"];

export default function ExamPage() {
  const [exam, setExam] = useState(exams[0]);
  const [subject, setSubject] = useState(subjects[0]);
  const [duration, setDuration] = useState("30");
  const [count, setCount] = useState("30");
  return <div className="content-stack">
    <div className="page-heading"><div><p className="eyebrow">EXAM PRACTICE</p><h1>Prepare with purpose.</h1><p className="muted">A calm, realistic test environment to help you build examination confidence.</p></div><span className="heading-icon blue-heading"><ClipboardCheck size={23}/></span></div>
    <section className="exam-hero"><div><span className="eyebrow eyebrow-light">ASSESSMENT MODE</span><h2>Focus on the test.<br/>Learn from the result.</h2><p>Exam Mode keeps feedback until submission, just like a real computer-based test.</p><div className="exam-hero-tags"><span><Clock3 size={14}/> Timed</span><span><ListChecks size={14}/> Review answers</span><span><ShieldCheck size={14}/> Auto-marked</span></div></div><div className="exam-hero-icon"><ClipboardCheck size={64}/></div></section>
    <section className="panel exam-setup"><div className="panel-heading"><div><p className="eyebrow">TEST CONFIGURATION</p><h2>Set up a practice test</h2></div><SlidersHorizontal size={20}/></div><div className="exam-setup-grid"><label className="form-section"><span className="field-label">Exam</span><select className="input-control" value={exam} onChange={(e)=>setExam(e.target.value)}>{exams.map((item)=><option key={item}>{item}</option>)}</select></label><label className="form-section"><span className="field-label">Subject</span><select className="input-control" value={subject} onChange={(e)=>setSubject(e.target.value)}>{subjects.map((item)=><option key={item}>{item}</option>)}</select></label><label className="form-section"><span className="field-label">Number of questions</span><select className="input-control" value={count} onChange={(e)=>setCount(e.target.value)}><option value="10">10 questions</option><option value="20">20 questions</option><option value="30">30 questions</option><option value="40">40 questions</option><option value="50">50 questions</option></select></label><label className="form-section"><span className="field-label">Time limit</span><select className="input-control" value={duration} onChange={(e)=>setDuration(e.target.value)}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option></select></label></div><div className="notice notice-neutral"><ShieldCheck size={17}/><span><strong>Question content is not connected yet.</strong> Your test settings are ready, but the start button will activate when reviewed questions have been published for this exam and subject.</span></div><button type="button" className="button button-disabled button-full" disabled>Question bank not yet available</button><p className="muted tiny-note">Selection: {exam} · {subject} · {count} questions · {duration} minutes.</p></section>
  </div>;
}
