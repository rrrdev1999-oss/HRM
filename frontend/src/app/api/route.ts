import { NextResponse } from "next/server";
import { seedDatabase } from "@/db/seed";

let seeded = false;

export async function GET() {
  if (!seeded) {
    try {
      await seedDatabase();
      seeded = true;
    } catch (e: any) {
      return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
    }
  }
  return NextResponse.json({ service: "HMS SaaS API", version: "2.0.0", status: "healthy", stack: "Next.js 15 + Drizzle + Postgres" });
}
