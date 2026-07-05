import { db } from "@/db/client";
import { patientTimeline } from "@/db/schema";
import type { SessionUser } from "@/auth";

export async function addTimelineEvent(
  user: SessionUser,
  patientId: string,
  kind: string,
  title: string,
  opts: { detail?: string; refId?: string; meta?: Record<string, unknown> } = {},
) {
  try {
    await db.insert(patientTimeline).values({
      tenantId: user.tenantId!,
      patientId,
      kind,
      title,
      detail: opts.detail ?? null,
      refId: opts.refId,
      actorId: user.id,
      actorName: user.name,
      meta: opts.meta ?? {},
    });
  } catch {
    // never throw
  }
}
