"use client";
import { useEffect } from "react";
import Link from "next/link";
export default function ErrorPage({error,reset}:{error:Error & {digest?:string};reset:()=>void}){useEffect(()=>{console.error(error)},[error]);return <main className="public-document"><p className="eyebrow">SOMETHING WENT WRONG</p><h1>Let's try that again.</h1><p className="document-lead">Your work has not intentionally been cleared. Try reloading this section, or return to your learning space.</p><div className="hero-actions"><button className="button button-primary" onClick={()=>reset()}>Try again</button><Link href="/home" className="button button-outline">Go to home</Link></div></main>}
