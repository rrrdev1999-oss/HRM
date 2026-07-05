"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { Badge } from "@/components/ui/badge";

export default function AuditPage() {
  const { data = [] } = useQuery({ queryKey: ["audit"], queryFn: () => api.get(`/api/audit-logs`) });
  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="mb-6">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Compliance</div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Audit logs</h1>
        <p className="text-sm text-muted-foreground mt-1">Immutable trail of PHI access and administrative changes.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <table className="hms-table min-w-[600px]">
          <thead><tr><th>When</th><th>User</th><th>Action</th><th>Resource</th><th>ID</th></tr></thead>
          <tbody>
            {data.length === 0 && <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">No audit entries yet.</td></tr>}
            {data.map((l: any) => (
              <tr key={l.id}>
                <td className="tabular-nums text-muted-foreground text-xs">{String(l.at).slice(0, 19).replace("T", " ")}</td>
                <td>{l.userEmail}</td>
                <td><Badge variant="outline" className="text-xs">{l.action}</Badge></td>
                <td className="capitalize">{l.resource}</td>
                <td className="font-mono text-xs">{String(l.resourceId ?? "").slice(0, 8)}…</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
