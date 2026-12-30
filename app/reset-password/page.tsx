import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata: Metadata = { title: "Choose a new password" };
export default function ResetPasswordPage() { return <main className="auth-page auth-page-simple"><Link href="/" className="brand brand-large">PassAll<span>.ng</span></Link><Suspense fallback={<div className="auth-card">Loading account form…</div>}><AuthForm mode="reset"/></Suspense></main>; }
