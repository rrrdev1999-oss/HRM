import Link from "next/link";
import { Rocket } from "lucide-react";

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div className="max-w-[900px] mx-auto">
      <div className="mb-6">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Roadmap</div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>
      <div className="rounded-2xl border border-dashed border-border bg-card p-8 sm:p-12 text-center">
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center mx-auto mb-4">
          <Rocket className="h-6 w-6 text-white" />
        </div>
        <h3 className="font-display text-lg sm:text-xl font-bold">Coming in Phase 2</h3>
        <p className="mt-2 text-muted-foreground text-sm max-w-md mx-auto">
          This module is on our roadmap. Reach out to prioritize it for your workspace.
        </p>
        <Link href="/app/dashboard" className="mt-6 inline-block text-sm font-semibold text-emerald-600 hover:text-emerald-700">
          Back to dashboard →
        </Link>
      </div>
    </div>
  );
}
