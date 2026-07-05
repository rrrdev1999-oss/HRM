import { db } from "@/db/client";
import { auditLogs } from "@/db/schema";
import type { SessionUser } from "@/auth";

export async function audit(
  user: SessionUser,
  action: string,
  resource: string,
  resourceId?: string,
  meta?: Record<string, unknown>,
) {
  try {
    await db.insert(auditLogs).values({
      tenantId: user.tenantId ?? undefined,
      userId: user.id,
      userEmail: user.email,
      action,
      resource,
      resourceId: resourceId ?? "",
      meta: meta ?? {},
    });
  } catch {
    // Never throw from audit
  }
}
