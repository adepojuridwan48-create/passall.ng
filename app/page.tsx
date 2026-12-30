import Link from "next/link";
import { ArrowRight, BookOpen, ChartNoAxesCombined, CheckCircle2, Clock3, GraduationCap, ShieldCheck, Sparkles, Target, Users } from "lucide-react";

const benefits = [
  { icon: Clock3, title: "Short study bursts", text: "Make a little progress in focused sessions that fit into your day." },
  { icon: Target, title: "Know what to work on", text: "See your learning patterns and get a clear next step when progress data is available." },
  { icon: Users, title: "Learn with your people", text: "Friendly squad challenges are designed to reward consistency, not pressure." },
];

export default function LandingPage() {
  return <main className="marketing-page">
    <header className="marketing-header"><Link href="/" className="brand brand-large">PassAll<span>.ng</span></Link><nav><Link href="/about">About</Link><Link href="/help">Help</Link><Link href="/login">Sign in</Link><Link href="/signup" className="button button-primary">Create account <ArrowRight size={16}/></Link></nav></header>
    <section className="marketing-hero">
      <div className="hero-copy"><span className="eyebrow eyebrow-green"><Sparkles size={14}/> A smarter study companion</span><h1>Make every small<br/><span>study session count.</span></h1><p>Prepare for JAMB, WAEC, NECO and more with a study space built around short sessions, helpful feedback and steady progress.</p><div className="hero-actions"><Link href="/signup" className="button button-primary">Start learning <ArrowRight size={17}/></Link><Link href="/login" className="button button-outline">I already have an account</Link></div><div className="hero-trust"><span><CheckCircle2 size={15}/> Learn at your pace</span><span><ShieldCheck size={15}/> Your progress, your space</span></div></div>
      <div className="hero-art" aria-label="Illustration of a study dashboard"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-card art-card-main"><div className="art-card-top"><span className="art-dot"/><span className="art-dot"/><span className="art-dot"/></div><span className="art-label">TODAY'S PROGRESS</span><strong className="art-number">One step<br/>at a time.</strong><div className="art-progress"><span/></div><div className="art-meta"><span>Daily focus</span><b>3 minutes</b></div></div><div className="art-card art-card-small"><span className="art-icon"><BookOpen size={20}/></span><div><b>Study burst</b><small>Ready when you are</small></div><span className="art-arrow"><ArrowRight size={15}/></span></div><div className="art-floating art-floating-top"><GraduationCap size={22}/></div><div className="art-floating art-floating-bottom"><ChartNoAxesCombined size={22}/></div></div>
    </section>
    <section className="feature-section"><div className="section-intro"><p className="eyebrow">A better way to prepare</p><h2>Serious about learning.<br/><span>Easy to get started.</span></h2><p>PassAll brings structure to exam preparation without making every study session feel like a full examination.</p></div><div className="feature-grid">{benefits.map(({icon:Icon,title,text})=><article className="feature-card" key={title}><span className="feature-icon"><Icon size={22}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="quiet-cta"><div><p className="eyebrow eyebrow-light">Your next step starts here</p><h2>Build confidence,<br/>one session at a time.</h2><p>Set your exam goal and create a study routine that works for you.</p></div><Link href="/signup" className="button button-lime">Create your free account <ArrowRight size={17}/></Link></section>
    <footer className="marketing-footer"><Link href="/" className="brand">PassAll<span>.ng</span></Link><span>Small sessions. Strong results.</span><nav><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/help">Support</Link></nav><small>© {new Date().getFullYear()} PassAll.ng</small></footer>
  </main>;
}
