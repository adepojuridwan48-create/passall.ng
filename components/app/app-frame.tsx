import Link from "next/link";
import { BookOpen, ChartNoAxesCombined, ClipboardCheck, Home, LifeBuoy, Settings, ShieldCheck, Sparkles, Users, UserRound } from "lucide-react";
import { BottomNav } from "@/components/bottom-nav";

const links = [
  { href: "/home", label: "Overview", Icon: Home },
  { href: "/study", label: "Study space", Icon: BookOpen },
  { href: "/exam", label: "Exam practice", Icon: ClipboardCheck },
  { href: "/progress", label: "My progress", Icon: ChartNoAxesCombined },
  { href: "/squad", label: "Squad", Icon: Users },
];

export function AppFrame({ children, displayName, email }: { children: React.ReactNode; displayName: string; email: string }) {
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "P";
  return (
    <div className="workspace">
      <aside className="desktop-sidebar">
        <Link href="/home" className="brand brand-large">PassAll<span>.ng</span></Link>
        <div className="sidebar-label">YOUR LEARNING SPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {links.map(({ href, label, Icon }) => <Link href={href} key={href}><Icon size={18}/><span>{label}</span></Link>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><Sparkles size={17}/><strong>Small steps add up.</strong><p>A little practice today makes tomorrow easier.</p></div>
          <Link href="/help"><LifeBuoy size={17}/> Help centre</Link>
          <Link href="/settings"><Settings size={17}/> Settings</Link>
          <Link href="/profile"><UserRound size={17}/> Your profile</Link>
          <div className="sidebar-account"><span className="avatar">{initials}</span><span className="account-copy"><strong>{displayName}</strong><small>{email}</small></span></div>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-topbar">
          <Link href="/home" className="brand">PassAll<span>.ng</span></Link>
          <div className="topbar-actions"><span className="trust-chip"><ShieldCheck size={14}/> Your learning space</span><Link href="/profile" className="avatar avatar-link" aria-label="Open profile">{initials}</Link></div>
        </header>
        <main className="page-content">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
