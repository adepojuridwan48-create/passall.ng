import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import Link from "next/link";
export const metadata: Metadata = { title: "Create an account" };
export default function SignupPage() { return <main className="auth-page"><div className="auth-aside"><Link href="/" className="brand brand-large">PassAll<span>.ng</span></Link><div><p className="eyebrow eyebrow-light">Your goals, your pace</p><h2>A little progress<br/>goes a long way.</h2><p>Start with your exam goals. Build your routine one manageable session at a time.</p></div><span className="aside-foot">Learn steadily. Prepare confidently.</span></div><Suspense fallback={<div className="auth-card">Loading account form…</div>}><AuthForm mode="signup"/></Suspense></main>; }
