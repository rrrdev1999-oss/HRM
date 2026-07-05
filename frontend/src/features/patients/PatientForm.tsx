"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { patientSchema, type PatientInput } from "@/features/patients/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function PatientForm({
  defaultValues, onSubmit, submitting, submitLabel, doctors = [],
}: {
  defaultValues?: Partial<PatientInput>;
  onSubmit: (data: PatientInput) => void | Promise<void>;
  submitting?: boolean;
  submitLabel?: string;
  doctors?: Array<{ id: string; name: string }>;
}) {
  const { register, handleSubmit, watch, setValue, formState: { errors, isDirty } } = useForm<PatientInput>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      status: "active", gender: "male",
      allergies: [], current_medications: [],
      ...defaultValues,
    },
  });

  const [allergyInput, setAllergyInput] = useState("");
  const [medInput, setMedInput] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>((defaultValues?.photo_url as any) ?? null);
  const photoRef = useRef<HTMLInputElement>(null);
  const draftKey = defaultValues && (defaultValues as any).id
    ? `patient-draft-${(defaultValues as any).id}` : "patient-draft-new";

  // Autosave draft
  const values = watch();
  useEffect(() => {
    if (!isDirty) return;
    const t = setTimeout(() => localStorage.setItem(draftKey, JSON.stringify(values)), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [JSON.stringify(values), isDirty]);

  // Restore draft
  useEffect(() => {
    const raw = localStorage.getItem(draftKey);
    if (!raw || defaultValues) return;
    try {
      const draft = JSON.parse(raw);
      Object.entries(draft).forEach(([k, v]) => setValue(k as any, v as any, { shouldDirty: false }));
      if (draft.photo_url) setPhotoPreview(draft.photo_url);
    } catch {}
    // eslint-disable-next-line
  }, []);

  const addToArr = (field: "allergies" | "current_medications", v: string, clear: () => void) => {
    const arr = (watch(field) as string[]) || [];
    if (!v.trim() || arr.includes(v.trim())) return;
    setValue(field, [...arr, v.trim()], { shouldDirty: true });
    clear();
  };
  const removeFromArr = (field: "allergies" | "current_medications", idx: number) => {
    const arr = [...((watch(field) as string[]) || [])];
    arr.splice(idx, 1);
    setValue(field, arr, { shouldDirty: true });
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2_000_000) { alert("Photo too large (max 2MB)"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setPhotoPreview(url);
      setValue("photo_url", url, { shouldDirty: true });
    };
    reader.readAsDataURL(file);
  };

  const doSubmit = async (data: PatientInput) => {
    await onSubmit(data);
    localStorage.removeItem(draftKey);
  };

  return (
    <form onSubmit={handleSubmit(doSubmit)} className="space-y-6" data-testid="patient-form">
      {/* Photo */}
      <div className="flex items-start gap-4">
        <div className="h-20 w-20 rounded-2xl bg-muted grid place-items-center overflow-hidden ring-1 ring-border">
          {photoPreview ? (
            <img src={photoPreview} alt="patient" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-muted-foreground">No photo</span>
          )}
        </div>
        <div className="flex-1">
          <Label>Photo (max 2MB)</Label>
          <div className="flex gap-2 mt-1">
            <Button type="button" variant="outline" size="sm" onClick={() => photoRef.current?.click()} data-testid="upload-photo-btn">
              <Upload className="h-3.5 w-3.5 mr-1" /> Upload
            </Button>
            {photoPreview && (
              <Button type="button" variant="ghost" size="sm" onClick={() => { setPhotoPreview(null); setValue("photo_url", null, { shouldDirty: true }); }}>
                Remove
              </Button>
            )}
            <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
          </div>
        </div>
      </div>

      <Section title="Basic details">
        <Field label="Full name" error={errors.name?.message} testid="pf-name" required>
          <Input {...register("name")} />
        </Field>
        <Field label="Gender">
          <Select value={watch("gender")} onValueChange={(v) => setValue("gender", v as any, { shouldDirty: true })}>
            <SelectTrigger data-testid="pf-gender"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="DOB" testid="pf-dob"><Input type="date" {...register("dob" as any)} /></Field>
        <Field label="Blood group" testid="pf-bg"><Input placeholder="O+, A-" {...register("blood_group" as any)} /></Field>
        <Field label="Status">
          <Select value={watch("status")} onValueChange={(v) => setValue("status", v as any, { shouldDirty: true })}>
            <SelectTrigger data-testid="pf-status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="deceased">Deceased</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Primary doctor">
          <Select value={(watch("primary_doctor_id") ?? "") as string} onValueChange={(v) => setValue("primary_doctor_id", v || null, { shouldDirty: true })}>
            <SelectTrigger data-testid="pf-doctor"><SelectValue placeholder="Optional" /></SelectTrigger>
            <SelectContent>{doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
      </Section>

      <Section title="Contact">
        <Field label="Phone" testid="pf-phone"><Input {...register("phone" as any)} /></Field>
        <Field label="Email" testid="pf-email" error={errors.email?.message as any}><Input type="email" {...register("email" as any)} /></Field>
        <Field label="Address" full testid="pf-address"><Input {...register("address" as any)} /></Field>
        <Field label="City" testid="pf-city"><Input {...register("city" as any)} /></Field>
        <Field label="State" testid="pf-state"><Input {...register("state" as any)} /></Field>
        <Field label="Pincode" testid="pf-pin"><Input {...register("pincode" as any)} /></Field>
      </Section>

      <Section title="Medical">
        <Field label="Allergies" full>
          <div className="flex gap-2">
            <Input value={allergyInput} onChange={(e) => setAllergyInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addToArr("allergies", allergyInput, () => setAllergyInput("")); } }}
              placeholder="Type and press Enter" data-testid="pf-allergy-input" />
            <Button type="button" variant="outline" onClick={() => addToArr("allergies", allergyInput, () => setAllergyInput(""))} data-testid="pf-allergy-add">Add</Button>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {(watch("allergies") ?? []).map((a: string, i: number) => (
              <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 text-xs">
                {a}<button type="button" onClick={() => removeFromArr("allergies", i)}><X className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        </Field>

        <Field label="Current medications" full>
          <div className="flex gap-2">
            <Input value={medInput} onChange={(e) => setMedInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addToArr("current_medications", medInput, () => setMedInput("")); } }}
              placeholder="Type and press Enter" data-testid="pf-med-input" />
            <Button type="button" variant="outline" onClick={() => addToArr("current_medications", medInput, () => setMedInput(""))}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {(watch("current_medications") ?? []).map((m: string, i: number) => (
              <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 text-xs">
                {m}<button type="button" onClick={() => removeFromArr("current_medications", i)}><X className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        </Field>

        <Field label="Past medical history" full testid="pf-mh"><Textarea rows={3} {...register("medical_history" as any)} /></Field>
        <Field label="Family history" full testid="pf-fh"><Textarea rows={2} {...register("family_history" as any)} /></Field>
      </Section>

      <Section title="Emergency contact">
        <Field label="Name" testid="pf-emg-name"><Input {...register("emergency_contact_name" as any)} /></Field>
        <Field label="Phone" testid="pf-emg-phone"><Input {...register("emergency_contact_phone" as any)} /></Field>
        <Field label="Relation" testid="pf-emg-rel"><Input placeholder="Spouse, Parent…" {...register("emergency_contact_relation" as any)} /></Field>
      </Section>

      <Section title="Insurance">
        <Field label="Provider" testid="pf-ins-prov"><Input {...register("insurance_provider" as any)} /></Field>
        <Field label="Policy number" testid="pf-ins-num"><Input {...register("insurance_number" as any)} /></Field>
      </Section>

      <Section title="Notes">
        <Field label="Internal notes" full testid="pf-notes"><Textarea rows={3} placeholder="Private notes visible only to staff" {...register("notes" as any)} /></Field>
      </Section>

      <div className="flex justify-end gap-2">
        <Button type="submit" data-testid="pf-submit-btn" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (submitLabel ?? "Save patient")}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold tracking-[0.15em] uppercase text-emerald-600 mb-3">{title}</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{children}</div>
    </div>
  );
}
function Field({ label, children, error, full, required, testid }: { label: string; children: React.ReactNode; error?: string; full?: boolean; required?: boolean; testid?: string }) {
  return (
    <div className={full ? "sm:col-span-2 lg:col-span-3" : ""} data-testid={testid}>
      <Label>{label}{required && <span className="text-red-500 ml-0.5">*</span>}</Label>
      <div className="mt-1">{children}</div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
