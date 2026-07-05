import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AppShell } from "@/features/app-shell/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const user = (session as any)?.user;
  if (!user) redirect("/login");
  return <AppShell user={user}>{children}</AppShell>;
}
