"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  role: z.enum(["patient", "doctor", "nurse", "receptionist", "tenant_admin"]),
});
type FormData = z.infer<typeof schema>;

export default function Register() {
  const router = useRouter();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: "patient", name: "", email: "", password: "", phone: "" },
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (data: FormData) => {
    setErr(""); setLoading(true);
    const r = await fetch("/api/auth/register", {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!r.ok) {
      const b = await r.json().catch(() => ({}));
      setErr(b?.error ?? "Registration failed"); setLoading(false); return;
    }
    await signIn("credentials", { email: data.email, password: data.password, redirect: false });
    setLoading(false);
    toast.success("Welcome to MediSuite!");
    router.push("/app/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:block relative overflow-hidden"
           style={{ background: "linear-gradient(135deg,#0b3d38 0%,#052e2b 50%,#0f172a 100%)" }}>
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative h-full flex flex-col p-10 text-white">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 to-blue-500 grid place-items-center">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <div className="font-display font-bold text-lg">MediSuite</div>
          </Link>
          <div className="my-auto max-w-md">
            <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-300/80 mb-4">Join MediSuite</div>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              Set up your workspace in minutes, not months.
            </h2>
            <ul className="mt-8 space-y-3 text-emerald-100/90 text-sm">
              <li>• Multi-role team members with fine-grained permissions</li>
              <li>• Unique MRN per tenant, longitudinal EHR</li>
              <li>• Integrated billing, Razorpay payments, GST-ready invoices</li>
              <li>• AI clinical summaries powered by Gemini 3 Flash</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-4 sm:p-6 md:p-10">
        <div className="w-full max-w-md">
          <h1 className="font-display text-3xl font-bold tracking-tight">Create account</h1>
          <p className="mt-2 text-sm text-muted-foreground">Start your free trial. No credit card required.</p>
          <form onSubmit={handleSubmit(submit)} className="mt-8 space-y-4">
            <div>
              <Label>Full name</Label>
              <Input data-testid="reg-name-input" className="mt-1.5 h-11" placeholder="Dr. Priya Sharma" {...register("name")} />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <Label>Email</Label>
              <Input data-testid="reg-email-input" type="email" className="mt-1.5 h-11" placeholder="you@hospital.com" {...register("email")} />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <Label>Password</Label>
              <Input data-testid="reg-password-input" type="password" className="mt-1.5 h-11" placeholder="Minimum 6 characters" {...register("password")} />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <Label>Phone (optional)</Label>
              <Input data-testid="reg-phone-input" className="mt-1.5 h-11" placeholder="+91 …" {...register("phone")} />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={watch("role")} onValueChange={(v) => setValue("role", v as any)}>
                <SelectTrigger data-testid="reg-role-select" className="mt-1.5 h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="patient">Patient</SelectItem>
                  <SelectItem value="doctor">Doctor</SelectItem>
                  <SelectItem value="nurse">Nurse</SelectItem>
                  <SelectItem value="receptionist">Receptionist</SelectItem>
                  <SelectItem value="tenant_admin">Hospital Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {err && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-300" data-testid="reg-error">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><span>{err}</span>
              </div>
            )}
            <Button type="submit" data-testid="reg-submit-btn" disabled={loading} className="w-full h-11">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create account"}
            </Button>
          </form>
          <div className="mt-8 text-sm text-muted-foreground text-center">
            Already have an account? <Link href="/login" data-testid="reg-to-login" className="text-emerald-600 hover:text-emerald-700 font-semibold">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
