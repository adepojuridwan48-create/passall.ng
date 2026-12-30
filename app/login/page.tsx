import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import Link from "next/link";
export const metadata: Metadata = { title: "Sign in" };
export default function LoginPage() { return <main className="auth-page"><div className="auth-aside"><Link href="/" className="brand brand-large">PassAll<span>.ng</span></Link><div><p className="eyebrow eyebrow-light">A calmer way to prepare</p><h2>Small sessions.<br/>Stronger confidence.</h2><p>Build a steady study habit, understand your weak spots and prepare with purpose.</p></div><span className="aside-foot">Made for the way students learn today.</span></div><Suspense><AuthForm mode="login"/></Suspense></main>; }
