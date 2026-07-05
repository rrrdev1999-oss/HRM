import { NextResponse } from "next/server";
import { seedDatabase } from "@/db/seed";

export async function POST() {
  try {
    const r = await seedDatabase();
    return NextResponse.json({ ok: true, tenant: r.tenant.name });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
export const GET = POST;
