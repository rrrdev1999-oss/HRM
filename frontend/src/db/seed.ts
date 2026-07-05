import { db } from "./client";
import { tenants, users, patients, departments, services, appointments, invoices, mrnCounters } from "./schema";
import bcrypt from "bcryptjs";
import { eq, and } from "drizzle-orm";

async function ensureTenant() {
  const existing = await db.select().from(tenants).where(eq(tenants.subdomain, "demo")).limit(1);
  if (existing[0]) return existing[0];
  const [t] = await db.insert(tenants).values({
    name: "Sunrise Multispecialty Hospital",
    subdomain: "demo",
    plan: "professional",
    country: "IN",
    currency: "INR",
    timezone: "Asia/Kolkata",
    primaryColor: "#059669",
  }).returning();
  return t;
}

async function ensureUser(email: string, password: string, name: string, role: string, tenantId: string | null) {
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing[0]) return existing[0];
  const [u] = await db.insert(users).values({
    email, name, role, tenantId: tenantId ?? undefined,
    passwordHash: await bcrypt.hash(password, 10),
  }).returning();
  return u;
}

async function nextMrn(tenantId: string): Promise<string> {
  const result: any = await db.execute(
    `INSERT INTO mrn_counters (tenant_id, seq) VALUES ('${tenantId}', 1)
     ON CONFLICT (tenant_id) DO UPDATE SET seq = mrn_counters.seq + 1
     RETURNING seq`
  );
  const seq = result[0]?.seq ?? 1;
  return `MRN${String(seq).padStart(6, "0")}`;
}

export async function seedDatabase() {
  const admin = await ensureUser(
    process.env.ADMIN_EMAIL ?? "admin@hms.com",
    process.env.ADMIN_PASSWORD ?? "Admin@123",
    "Platform Admin", "super_admin", null,
  );

  const tenant = await ensureTenant();
  const tid = tenant.id;

  const hospitalAdmin = await ensureUser("hospital@hms.com", "Hospital@123", "Dr. Rajesh Kapoor", "tenant_admin", tid);
  const doctor = await ensureUser("doctor@hms.com", "Doctor@123", "Dr. Priya Sharma", "doctor", tid);
  await ensureUser("reception@hms.com", "Reception@123", "Anita Verma", "receptionist", tid);

  // Patient user linked patient
  const patientUser = await ensureUser("patient@hms.com", "Patient@123", "Amit Patel", "patient", tid);
  const patExists = await db.select().from(patients).where(and(eq(patients.tenantId, tid), eq(patients.userId, patientUser.id))).limit(1);
  if (!patExists[0]) {
    const mrn = await nextMrn(tid);
    await db.insert(patients).values({
      tenantId: tid, userId: patientUser.id, mrn, name: "Amit Patel",
      gender: "male", dob: "1990-06-15", phone: "+91 98765 43210",
      email: "patient@hms.com", bloodGroup: "O+", allergies: ["Penicillin"],
    });
  }

  // Departments
  const deptCount = await db.select({ id: departments.id }).from(departments).where(eq(departments.tenantId, tid));
  if (deptCount.length === 0) {
    await db.insert(departments).values([
      { tenantId: tid, name: "General Medicine", code: "GM" },
      { tenantId: tid, name: "Cardiology", code: "CARD" },
      { tenantId: tid, name: "Orthopedics", code: "ORTHO" },
      { tenantId: tid, name: "Pediatrics", code: "PED" },
      { tenantId: tid, name: "Dermatology", code: "DERM" },
    ]);
  }

  // Services
  const svcCount = await db.select({ id: services.id }).from(services).where(eq(services.tenantId, tid));
  if (svcCount.length === 0) {
    await db.insert(services).values([
      { tenantId: tid, name: "General Consultation", category: "consultation", price: 500 },
      { tenantId: tid, name: "Specialist Consultation", category: "consultation", price: 1200 },
      { tenantId: tid, name: "Complete Blood Count", category: "lab", price: 350 },
      { tenantId: tid, name: "Lipid Profile", category: "lab", price: 800 },
      { tenantId: tid, name: "Chest X-Ray", category: "radiology", price: 600 },
      { tenantId: tid, name: "ECG", category: "diagnostics", price: 400 },
      { tenantId: tid, name: "Room - General Ward (per day)", category: "ipd", price: 2500 },
      { tenantId: tid, name: "Room - Private (per day)", category: "ipd", price: 6000 },
    ]);
  }

  // Sample patients
  const patCount = await db.select({ id: patients.id }).from(patients).where(eq(patients.tenantId, tid));
  if (patCount.length < 4) {
    const samples = [
      { name: "Rohan Mehta", gender: "male", dob: "1985-03-22", phone: "+91 90000 11111", bg: "B+", allergies: [] as string[] },
      { name: "Sneha Iyer", gender: "female", dob: "1992-11-05", phone: "+91 90000 22222", bg: "A+", allergies: ["Sulfa drugs"] },
      { name: "Vikram Singh", gender: "male", dob: "1978-07-14", phone: "+91 90000 33333", bg: "O-", allergies: [] },
      { name: "Kavya Reddy", gender: "female", dob: "2001-01-30", phone: "+91 90000 44444", bg: "AB+", allergies: [] },
      { name: "Mohammed Khan", gender: "male", dob: "1965-09-18", phone: "+91 90000 55555", bg: "A-", allergies: ["Aspirin"] },
    ];
    for (const s of samples) {
      const mrn = await nextMrn(tid);
      await db.insert(patients).values({
        tenantId: tid, mrn, name: s.name, gender: s.gender, dob: s.dob,
        phone: s.phone, bloodGroup: s.bg, allergies: s.allergies,
      });
    }
  }

  // Sample appointments
  const apptCount = await db.select({ id: appointments.id }).from(appointments).where(eq(appointments.tenantId, tid));
  if (apptCount.length < 4) {
    const allPatients = await db.select().from(patients).where(eq(patients.tenantId, tid)).limit(6);
    const allDepts = await db.select().from(departments).where(eq(departments.tenantId, tid));
    const base = new Date();
    base.setHours(10, 0, 0, 0);
    for (let i = 0; i < Math.min(5, allPatients.length); i++) {
      const when = new Date(base.getTime() + i * 3600 * 1000);
      await db.insert(appointments).values({
        tenantId: tid,
        patientId: allPatients[i].id,
        doctorId: doctor.id,
        departmentId: allDepts[i % allDepts.length]?.id,
        scheduledAt: when,
        reason: "General check-up",
        mode: "in_person",
        status: "scheduled",
        token: i + 1,
      });
    }
  }

  // Sample invoices
  const invCount = await db.select({ id: invoices.id }).from(invoices).where(eq(invoices.tenantId, tid));
  if (invCount.length < 2) {
    const somePatients = await db.select().from(patients).where(eq(patients.tenantId, tid)).limit(2);
    for (const p of somePatients) {
      const items = [
        { service: "General Consultation", qty: 1, unit_price: 500 },
        { service: "Complete Blood Count", qty: 1, unit_price: 350 },
      ];
      const subtotal = 850, tax = 153, total = 1003;
      const invNo = `INV-DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      await db.insert(invoices).values({
        tenantId: tid, patientId: p.id, invoiceNo: invNo,
        items, subtotal, taxPercent: 18, tax, discount: 0, total, amountPaid: 0,
        status: "unpaid", currency: "INR",
      });
    }
  }

  return { admin, tenant };
}

export { nextMrn };
