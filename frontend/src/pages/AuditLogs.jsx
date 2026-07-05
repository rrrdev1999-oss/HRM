import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";

export default function AuditLogs() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get("/audit-logs").then((r) => setItems(r.data)).catch(() => setItems([])); }, []);

  return (
    <div className="max-w-[1400px]">
      <div className="mb-6">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Compliance</div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Audit logs</h1>
        <p className="text-sm text-muted-foreground mt-1">Immutable trail of PHI access and administrative changes.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="hms-table">
          <thead><tr><th>When</th><th>User</th><th>Action</th><th>Resource</th><th>ID</th></tr></thead>
          <tbody>
            {items.length === 0 && <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">No audit entries yet.</td></tr>}
            {items.map((l) => (
              <tr key={l.id}>
                <td className="tabular-nums text-muted-foreground text-xs">{l.at?.slice(0,19).replace("T"," ")}</td>
                <td>{l.user_email}</td>
                <td><Badge variant="outline" className="text-xs">{l.action}</Badge></td>
                <td className="capitalize">{l.resource}</td>
                <td className="font-mono text-xs">{l.resource_id?.slice(0,8)}…</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
