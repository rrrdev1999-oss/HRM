import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { seedDatabase } from "@/db/seed";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["patient", "doctor", "nurse", "receptionist", "tenant_admin"]).default("patient"),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0]?.message }, { status: 400 });
  const email = parsed.data.email.toLowerCase().trim();
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) return NextResponse.json({ error: "Email already registered" }, { status: 400 });

  // Attach to demo tenant unless super_admin
  const { tenant } = await seedDatabase();
  const [u] = await db.insert(users).values({
    email, name: parsed.data.name, role: parsed.data.role,
    phone: parsed.data.phone, tenantId: tenant.id,
    passwordHash: await bcrypt.hash(parsed.data.password, 10),
  }).returning();

  return NextResponse.json({ id: u.id, email: u.email, name: u.name, role: u.role, tenantId: u.tenantId });
}
