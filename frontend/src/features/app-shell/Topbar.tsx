"use client";
import { useUI } from "@/hooks/useUI";
import { Bell, Menu, Moon, Search, Sun } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function Topbar({ user }: { user: { name: string; role: string } }) {
  const { theme, toggleTheme, setMobileNavOpen, sidebarCollapsed } = useUI();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="h-full flex items-center gap-2 sm:gap-3 px-4 sm:px-6">
        <button data-testid="mobile-nav-toggle" onClick={() => setMobileNavOpen(true)}
                className="lg:hidden h-9 w-9 grid place-items-center rounded-lg hover:bg-muted text-muted-foreground"
                aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            data-testid="global-search-input"
            placeholder="Search patients, MRN…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && q.trim()) router.push(`/app/patients?q=${encodeURIComponent(q.trim())}`);
            }}
            className="pl-9 h-9 bg-muted/40 border-transparent focus-visible:bg-background"
          />
        </div>

        <div className="flex-1 hidden sm:block" />

        {mounted && (
          <button onClick={toggleTheme} data-testid="theme-toggle"
                  className="h-9 w-9 grid place-items-center rounded-lg hover:bg-muted text-muted-foreground"
                  title="Toggle theme" aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        )}
        <button className="h-9 w-9 grid place-items-center rounded-lg hover:bg-muted text-muted-foreground relative"
                aria-label="Notifications">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-emerald-500 rounded-full" />
        </button>

        <div className="hidden md:flex items-center gap-3 pl-3 border-l border-border">
          <div className="text-right leading-tight">
            <div className="text-sm font-semibold truncate max-w-[140px]">{user.name}</div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-wider truncate">{user.role.replace("_", " ")}</div>
          </div>
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-sm font-semibold shrink-0">
            {user.name?.[0]?.toUpperCase() ?? "U"}
          </div>
        </div>
      </div>
    </header>
  );
}
