import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patients, users } from "@/db/schema";
import { and, eq, or, ilike, asc, desc } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return new NextResponse("", { status: 204 });
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    const format = url.searchParams.get("format") ?? "csv";

    const filters: any[] = [eq(patients.tenantId, user.tenantId)];
    if (q) {
      filters.push(or(
        ilike(patients.name, `%${q}%`),
        ilike(patients.mrn, `%${q}%`),
        ilike(patients.phone, `%${q}%`),
        ilike(patients.email, `%${q}%`),
      ));
    }

    const rows = await db.select({
      mrn: patients.mrn, name: patients.name, gender: patients.gender,
      dob: patients.dob, phone: patients.phone, email: patients.email,
      bloodGroup: patients.bloodGroup, status: patients.status,
      allergies: patients.allergies, address: patients.address,
      city: patients.city, state: patients.state, pincode: patients.pincode,
      insuranceProvider: patients.insuranceProvider, insuranceNumber: patients.insuranceNumber,
      doctorName: users.name, createdAt: patients.createdAt,
    })
      .from(patients).leftJoin(users, eq(patients.primaryDoctorId, users.id))
      .where(and(...filters)).orderBy(desc(patients.createdAt));

    if (format === "csv") {
      const headers = ["MRN", "Name", "Gender", "DOB", "Phone", "Email", "Blood Group", "Status",
        "Allergies", "Address", "City", "State", "Pincode", "Insurance Provider", "Insurance Number",
        "Primary Doctor", "Registered At"];
      const escape = (v: any) => {
        if (v == null) return "";
        const s = Array.isArray(v) ? v.join("; ") : String(v);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const lines = [headers.join(",")];
      for (const r of rows) {
        lines.push([
          r.mrn, r.name, r.gender, r.dob, r.phone, r.email, r.bloodGroup, r.status,
          r.allergies, r.address, r.city, r.state, r.pincode,
          r.insuranceProvider, r.insuranceNumber, r.doctorName,
          r.createdAt ? new Date(r.createdAt as any).toISOString() : "",
        ].map(escape).join(","));
      }
      return new NextResponse(lines.join("\n"), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="patients-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    // JSON fallback for xlsx (client-side XLSX build)
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
