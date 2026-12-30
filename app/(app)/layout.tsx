import { redirect } from "next/navigation";
import { AppFrame } from "@/components/app/app-frame";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/config/env";

export const dynamic = "force-dynamic";

export default async function AuthenticatedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!hasSupabaseEnv()) redirect("/setup");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/home");
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  return <AppFrame displayName={profile?.display_name ?? "Your account"} email={user.email ?? "Signed-in student"}>{children}</AppFrame>;
}
