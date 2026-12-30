"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle, Mail, LockKeyhole, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "login" | "signup" | "forgot" | "reset";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [displayName, setDisplayName] = useState("");
  const [ageBand, setAgeBand] = useState("13_17");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage(""); setBusy(true);
    try {
      const supabase = createClient();
      if (mode === "signup") {
        if (displayName.trim().length < 2 || displayName.trim().length > 24) throw new Error("Your display name must be between 2 and 24 characters.");
        if (password.length < 10) throw new Error("Use at least 10 characters for your password.");
        if (password !== confirmPassword) throw new Error("Your passwords do not match.");
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(), password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
            data: { display_name: displayName.trim(), age_band: ageBand },
          },
        });
        if (authError) throw authError;
        if (data.session) { router.replace("/onboarding"); router.refresh(); }
        else { setComplete(true); setMessage("Your account request is ready. Check your email for the verification link to finish creating your account."); }
      }
      if (mode === "login") {
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (authError) throw authError;
        const { data: profile } = await supabase.from("profiles").select("exam_id").eq("id", data.user.id).maybeSingle();
        const requested = searchParams.get("next");
        const safeNext = requested?.startsWith("/") && !requested.startsWith("//") ? requested : null;
        router.replace(safeNext ?? (profile?.exam_id ? "/home" : "/onboarding"));
        router.refresh();
      }
      if (mode === "forgot") {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
        if (authError) throw authError;
        setComplete(true); setMessage("If an account exists for that email, a password-reset link will arrive shortly.");
      }
      if (mode === "reset") {
        if (password.length < 10) throw new Error("Use at least 10 characters for your new password.");
        if (password !== confirmPassword) throw new Error("Your passwords do not match.");
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setComplete(true); setMessage("Your password has been updated. You can now sign in with your new password.");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  const title = mode === "signup" ? "Create your account" : mode === "login" ? "Welcome back" : mode === "forgot" ? "Reset your password" : "Choose a new password";
  const subtitle = mode === "signup" ? "Set up a learning space that moves at your pace." : mode === "login" ? "Pick up where your learning left off." : mode === "forgot" ? "We’ll send a secure link if an account matches your email." : "Choose a strong password you have not used elsewhere.";

  if (complete) return <section className="auth-card auth-card-message"><div className="success-mark"><Mail size={24}/></div><p className="eyebrow">PassAll account</p><h1>{mode === "reset" ? "Password updated" : mode === "signup" ? "Check your inbox" : "Check your email"}</h1><p className="muted">{message}</p><Link className="button button-primary button-full" href={mode === "reset" ? "/login" : "/"}>{mode === "reset" ? "Go to sign in" : "Back to PassAll"}<ArrowRight size={17}/></Link></section>;

  return <section className="auth-card">
    <div className="auth-brand"><Link href="/" className="brand brand-large">PassAll<span>.ng</span></Link><span className="trust-chip"><LockKeyhole size={13}/> Secure student account</span></div>
    <p className="eyebrow">{mode === "signup" ? "Start with a small step" : mode === "login" ? "Good to have you back" : "Account help"}</p>
    <h1>{title}</h1><p className="muted auth-subtitle">{subtitle}</p>
    <form onSubmit={onSubmit} className="form-stack">
      {mode === "signup" && <>
        <label className="field-label" htmlFor="displayName">Display name</label>
        <div className="input-wrap"><UserRound size={17}/><input id="displayName" autoComplete="nickname" maxLength={24} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="What should we call you?" required/></div>
        <label className="field-label" htmlFor="ageBand">Age group</label>
        <select id="ageBand" className="input-control" value={ageBand} onChange={(e) => setAgeBand(e.target.value)}><option value="13_17">Under 18</option><option value="18_plus">18 or older</option></select>
        <p className="field-note">PassAll is designed for students. For under-18 accounts, guardian consent and extra safeguards must be completed before social features are enabled. We do not ask for your full date of birth here.</p>
      </>}
      {mode !== "reset" && <label className="field-label" htmlFor="email">Email address</label>}
      {mode !== "reset" && <div className="input-wrap"><Mail size={17}/><input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required/></div>}
      {mode !== "forgot" && <>
        <label className="field-label" htmlFor="password">{mode === "reset" ? "New password" : "Password"}</label>
        <div className="input-wrap"><LockKeyhole size={17}/><input id="password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === "login" ? "Enter your password" : "At least 10 characters"} required minLength={10}/><button type="button" className="input-icon-button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
      </>}
      {(mode === "signup" || mode === "reset") && <><label className="field-label" htmlFor="confirmPassword">Confirm password</label><div className="input-wrap"><LockKeyhole size={17}/><input id="confirmPassword" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter your password again" required minLength={10}/></div></>}
      {mode === "signup" && <label className="consent-check"><input type="checkbox" required/> <span>I agree to the <Link href="/terms">Terms</Link> and have read the <Link href="/privacy">Privacy Notice</Link>.</span></label>}
      {mode === "login" && <div className="form-row-end"><Link href="/forgot-password">Forgot password?</Link></div>}
      {error && <p role="alert" className="form-error">{error}</p>}
      <button type="submit" className="button button-primary button-full" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17}/> Please wait…</> : <>{mode === "signup" ? "Create account" : mode === "login" ? "Sign in" : mode === "forgot" ? "Send reset link" : "Update password"}<ArrowRight size={17}/></>}</button>
    </form>
    <div className="auth-switch">{mode === "signup" ? <>Already registered? <Link href="/login">Sign in</Link></> : mode === "login" ? <>New to PassAll? <Link href="/signup">Create an account</Link></> : mode === "forgot" ? <Link href="/login">Back to sign in</Link> : <Link href="/login">Back to sign in</Link>}</div>
    <p className="auth-legal">By continuing, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Notice</Link>.</p>
  </section>;
}
