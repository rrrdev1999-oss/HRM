import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Activity, Loader2, AlertCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "patient", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target?.value ?? e }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (res.ok) {
      toast.success("Account created!");
      navigate("/app/dashboard");
    } else setError(res.error);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:block relative overflow-hidden"
           style={{ background: "linear-gradient(135deg,#0b3d38 0%,#052e2b 50%,#0f172a 100%)" }}>
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative h-full flex flex-col p-10 text-white">
          <Link to="/" className="flex items-center gap-2">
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

      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <h1 className="font-display text-3xl font-bold tracking-tight">Create account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Start your free trial. No credit card required.
          </p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" data-testid="reg-name-input" required value={form.name} onChange={set("name")} className="mt-1.5 h-11" placeholder="Dr. Priya Sharma" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" data-testid="reg-email-input" required type="email" value={form.email} onChange={set("email")} className="mt-1.5 h-11" placeholder="you@hospital.com" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" data-testid="reg-password-input" required type="password" minLength={6} value={form.password} onChange={set("password")} className="mt-1.5 h-11" placeholder="Minimum 6 characters" />
            </div>
            <div>
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input id="phone" data-testid="reg-phone-input" value={form.phone} onChange={set("phone")} className="mt-1.5 h-11" placeholder="+91 …" />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger data-testid="reg-role-select" className="mt-1.5 h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="patient">Patient</SelectItem>
                  <SelectItem value="doctor">Doctor</SelectItem>
                  <SelectItem value="nurse">Nurse</SelectItem>
                  <SelectItem value="receptionist">Receptionist</SelectItem>
                  <SelectItem value="tenant_admin">Hospital Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-300"
                   data-testid="reg-error">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <Button type="submit" data-testid="reg-submit-btn" disabled={loading}
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create account"}
            </Button>
          </form>
          <div className="mt-8 text-sm text-muted-foreground text-center">
            Already have an account?{" "}
            <Link to="/login" data-testid="reg-to-login" className="text-emerald-600 hover:text-emerald-700 font-semibold">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
