import Link from "next/link";
import { BookOpen, Bookmark, BrainCircuit, Clock3, Compass, Lightbulb, Sparkles } from "lucide-react";

export default function StudyPage() {
  return <div className="content-stack">
    <div className="page-heading"><div><p className="eyebrow">STUDY SPACE</p><h1>Learn a little. Understand a lot.</h1><p className="muted">Choose a learning path that fits your time and focus.</p></div><span className="heading-icon"><BookOpen size={23}/></span></div>
    <section className="study-intro"><div><span className="eyebrow eyebrow-light">LEARNING, NOT PRESSURE</span><h2>Your pace is a good place to start.</h2><p>When the reviewed question library is connected, you'll be able to practise topics, get hints and see explanations as you go.</p></div><span className="study-intro-icon"><BrainCircuit size={38}/></span></section>
    <div className="section-title"><div><p className="eyebrow">CHOOSE A FORMAT</p><h2>Ways to study</h2></div></div>
    <section className="study-path-grid">
      <article className="study-path-card"><span className="path-icon path-teal"><Sparkles size={20}/></span><div><h3>Swipe Study</h3><p>Quick question cards in a focused three-minute session.</p><span className="path-meta"><Clock3 size={13}/> 3–5 minutes</span></div><span className="path-status">Question bank pending</span></article>
      <article className="study-path-card"><span className="path-icon path-blue"><Compass size={20}/></span><div><h3>Topic practice</h3><p>Work through a subject one topic at a time, with explanations.</p><span className="path-meta"><BookOpen size={13}/> Your chosen topic</span></div><span className="path-status">Question bank pending</span></article>
      <article className="study-path-card"><span className="path-icon path-gold"><Lightbulb size={20}/></span><div><h3>Guided revision</h3><p>Review concepts, key ideas and worked examples before practice.</p><span className="path-meta"><BrainCircuit size={13}/> Learn then practise</span></div><span className="path-status">Content setup pending</span></article>
      <article className="study-path-card"><span className="path-icon path-purple"><Bookmark size={20}/></span><div><h3>Saved questions</h3><p>Return to questions and explanations you want to revisit.</p><span className="path-meta"><Bookmark size={13}/> Your personal library</span></div><span className="path-status">Available after content launch</span></article>
    </section>
    <section className="empty-library panel"><div className="empty-illustration"><BookOpen size={30}/><span>?</span></div><p className="eyebrow">CONTENT LIBRARY</p><h2>Your learning space is ready.</h2><p className="muted">Questions and topic lessons will appear here after the PassAll content team imports and reviews them. No placeholder or unverified questions are being shown.</p><Link href="/help" className="text-link">How PassAll content works <span>→</span></Link></section>
  </div>;
}
