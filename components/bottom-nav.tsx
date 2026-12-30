"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, ClipboardCheck, Users, UserRound } from "lucide-react";

const items = [
  { id: "home", href: "/home", label: "Home", Icon: Home },
  { id: "study", href: "/study", label: "Study", Icon: BookOpen },
  { id: "exam", href: "/exam", label: "Exam", Icon: ClipboardCheck },
  { id: "squad", href: "/squad", label: "Squad", Icon: Users },
  { id: "profile", href: "/profile", label: "Profile", Icon: UserRound },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const active = items.find((item) => pathname === item.href || (item.id === "profile" && pathname.startsWith("/settings")))?.id;
  return <nav className="bottom-nav" aria-label="Main navigation">{items.map(({ id, href, label, Icon }) => <Link key={id} href={href} className="nav-link" aria-current={active === id ? "page" : undefined}><Icon size={20} strokeWidth={active === id ? 2.5 : 1.8}/><span>{label}</span></Link>)}</nav>;
}
