import { z } from "zod";

export const patientSchema = z.object({
  name: z.string().min(2, "Name is required"),
  gender: z.enum(["male", "female", "other"]),
  dob: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  pincode: z.string().optional().nullable(),
  blood_group: z.string().optional().nullable(),
  allergies: z.array(z.string()).default([]),
  medical_history: z.string().optional().nullable(),
  current_medications: z.array(z.string()).default([]),
  family_history: z.string().optional().nullable(),
  emergency_contact_name: z.string().optional().nullable(),
  emergency_contact_phone: z.string().optional().nullable(),
  emergency_contact_relation: z.string().optional().nullable(),
  insurance_provider: z.string().optional().nullable(),
  insurance_number: z.string().optional().nullable(),
  photo_url: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  primary_doctor_id: z.string().uuid().optional().nullable(),
  status: z.enum(["active", "inactive", "deceased"]).default("active"),
});

export type PatientInput = z.infer<typeof patientSchema>;

export const patientPatchSchema = patientSchema.partial();
