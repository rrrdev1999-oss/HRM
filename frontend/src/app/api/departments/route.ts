import { NextResponse } from "next/server";
import { requireAuth, requireRole } from "@/auth";
import { db } from "@/db/client";
import { departments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

export async function GET() {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json([]);
    const rows = await db.select().from(departments).where(eq(departments.tenantId, user.tenantId));
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

const schema = z.object({ name: z.string().min(2), code: z.string().min(1), description: z.string().optional().nullable() });

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    requireRole(user, "tenant_admin");
    const body = await req.json();
    const p = schema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
    const [row] = await db.insert(departments).values({
      tenantId: user.tenantId!, name: p.data.name, code: p.data.code, description: p.data.description ?? null,
    }).returning();
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
