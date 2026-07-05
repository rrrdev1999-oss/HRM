// Shared HTTP helper for TanStack Query hooks (same-origin, credentials included)
async function req(path: string, opts: RequestInit = {}) {
  const res = await fetch(path, { credentials: "include", headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(detail?.error ?? res.statusText);
  }
  return res.json();
}
export const api = {
  get: (p: string) => req(p),
  post: (p: string, body: any) => req(p, { method: "POST", body: JSON.stringify(body) }),
  patch: (p: string, body: any) => req(p, { method: "PATCH", body: JSON.stringify(body) }),
  del: (p: string) => req(p, { method: "DELETE" }),
};
