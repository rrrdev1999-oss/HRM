import {
  pgTable, uuid, text, timestamp, integer, boolean, jsonb, real, unique, index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  subdomain: text("subdomain").notNull().unique(),
  plan: text("plan").notNull().default("starter"),
  country: text("country").notNull().default("IN"),
  currency: text("currency").notNull().default("INR"),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  primaryColor: text("primary_color").notNull().default("#059669"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").references(() => tenants.id, { onDelete: "cascade" }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(), // super_admin | tenant_admin | doctor | nurse | receptionist | lab_tech | pharmacist | billing | patient
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  tenantRoleIdx: index("users_tenant_role_idx").on(t.tenantId, t.role),
}));

export const patients = pgTable("patients", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  mrn: text("mrn").notNull(),
  name: text("name").notNull(),
  gender: text("gender").notNull().default("other"),
  dob: text("dob"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  pincode: text("pincode"),
  bloodGroup: text("blood_group"),
  allergies: jsonb("allergies").$type<string[]>().notNull().default([]),
  medicalHistory: text("medical_history"),
  currentMedications: jsonb("current_medications").$type<string[]>().notNull().default([]),
  familyHistory: text("family_history"),
  immunizations: jsonb("immunizations").$type<Array<{ name: string; date: string }>>().notNull().default([]),
  emergencyContactName: text("emergency_contact_name"),
  emergencyContactPhone: text("emergency_contact_phone"),
  emergencyContactRelation: text("emergency_contact_relation"),
  insuranceProvider: text("insurance_provider"),
  insuranceNumber: text("insurance_number"),
  insurance: text("insurance"),
  photoUrl: text("photo_url"),
  notes: text("notes"),
  primaryDoctorId: uuid("primary_doctor_id").references(() => users.id, { onDelete: "set null" }),
  status: text("status").notNull().default("active"), // active | inactive | deceased
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => ({
  tenantMrn: unique().on(t.tenantId, t.mrn),
  nameIdx: index("patients_name_idx").on(t.tenantId, t.name),
  statusIdx: index("patients_status_idx").on(t.tenantId, t.status),
}));

export const patientDocuments = pgTable("patient_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull().default("other"), // report | scan | prescription | insurance | other
  mimeType: text("mime_type"),
  size: integer("size"),
  dataUrl: text("data_url").notNull(), // base64 data URL (stored inline for MVP; production would use object storage)
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const patientTimeline = pgTable("patient_timeline", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // registered | consultation | appointment | prescription | lab | radiology | payment | note | status_change | document
  title: text("title").notNull(),
  detail: text("detail"),
  refId: uuid("ref_id"),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  actorName: text("actor_name"),
  meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
  at: timestamp("at").notNull().defaultNow(),
}, (t) => ({ patientAtIdx: index("timeline_patient_at_idx").on(t.patientId, t.at) }));

export const mrnCounters = pgTable("mrn_counters", {
  tenantId: uuid("tenant_id").primaryKey().references(() => tenants.id, { onDelete: "cascade" }),
  seq: integer("seq").notNull().default(0),
});

export const departments = pgTable("departments", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  code: text("code").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull().default("consultation"),
  price: real("price").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  departmentId: uuid("department_id").references(() => departments.id, { onDelete: "set null" }),
  scheduledAt: timestamp("scheduled_at").notNull(),
  reason: text("reason"),
  mode: text("mode").notNull().default("in_person"),
  status: text("status").notNull().default("scheduled"),
  token: integer("token").notNull().default(0),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({ scheduledIdx: index("appts_scheduled_idx").on(t.tenantId, t.scheduledAt) }));

export const consultations = pgTable("consultations", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  appointmentId: uuid("appointment_id").references(() => appointments.id, { onDelete: "set null" }),
  doctorId: uuid("doctor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  doctorName: text("doctor_name").notNull(),
  chiefComplaint: text("chief_complaint").notNull().default(""),
  subjective: text("subjective").notNull().default(""),
  objective: text("objective").notNull().default(""),
  assessment: text("assessment").notNull().default(""),
  plan: text("plan").notNull().default(""),
  vitals: jsonb("vitals").$type<Record<string, string>>().notNull().default({}),
  diagnoses: jsonb("diagnoses").$type<Array<{ code: string; label: string }>>().notNull().default([]),
  prescriptions: jsonb("prescriptions").$type<Array<Record<string, string>>>().notNull().default([]),
  aiSummary: text("ai_summary"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  invoiceNo: text("invoice_no").notNull().unique(),
  items: jsonb("items").$type<Array<{ service: string; qty: number; unit_price: number }>>().notNull().default([]),
  subtotal: real("subtotal").notNull().default(0),
  taxPercent: real("tax_percent").notNull().default(18),
  tax: real("tax").notNull().default(0),
  discount: real("discount").notNull().default(0),
  total: real("total").notNull().default(0),
  amountPaid: real("amount_paid").notNull().default(0),
  status: text("status").notNull().default("unpaid"),
  currency: text("currency").notNull().default("INR"),
  notes: text("notes"),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  invoiceId: uuid("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
  orderId: text("order_id").notNull(),
  paymentId: text("payment_id"),
  amount: integer("amount").notNull(), // paise
  currency: text("currency").notNull().default("INR"),
  status: text("status").notNull().default("created"),
  mode: text("mode").notNull().default("mock"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").references(() => tenants.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  userEmail: text("user_email"),
  action: text("action").notNull(),
  resource: text("resource").notNull(),
  resourceId: text("resource_id"),
  meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
  at: timestamp("at").notNull().defaultNow(),
});

// Relations
export const tenantsRel = relations(tenants, ({ many }) => ({
  users: many(users),
  patients: many(patients),
}));

export const patientsRel = relations(patients, ({ one, many }) => ({
  tenant: one(tenants, { fields: [patients.tenantId], references: [tenants.id] }),
  appointments: many(appointments),
  consultations: many(consultations),
  invoices: many(invoices),
}));
