import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Activity, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const DEMO_ACCOUNTS = [
  { label: "Hospital Admin", email: "hospital@hms.com", password: "Hospital@123" },
  { label: "Doctor", email: "doctor@hms.com", password: "Doctor@123" },
  { label: "Receptionist", email: "reception@hms.com", password: "Reception@123" },
  { label: "Patient", email: "patient@hms.com", password: "Patient@123" },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.ok) {
      toast.success(`Welcome back, ${res.user.name}`);
      navigate(res.user.role === "patient" ? "/app/dashboard" : "/app/dashboard");
    } else setError(res.error);
  };

  const quickLogin = async (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError("");
    setLoading(true);
    const res = await login(acc.email, acc.password);
    setLoading(false);
    if (res.ok) {
      toast.success(`Signed in as ${res.user.name}`);
      navigate("/app/dashboard");
    } else setError(res.error);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex relative flex-col justify-between p-10 text-white overflow-hidden"
           style={{ background: "linear-gradient(135deg,#052e2b 0%,#0b3d38 40%,#0f172a 100%)" }}>
        <div className="absolute inset-0 opacity-40 bg-grid" style={{ backgroundSize: "40px 40px" }} />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 to-blue-500 grid place-items-center shadow-lg shadow-emerald-500/30">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-bold text-lg tracking-tight">MediSuite</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-emerald-200/80 -mt-0.5">Hospital OS</div>
            </div>
          </Link>
        </div>

        <div className="relative">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-300/80 mb-4">Trusted by care teams</div>
          <blockquote className="font-display text-2xl md:text-3xl font-semibold leading-tight tracking-tight">
            "MediSuite unified our OPD, pharmacy and billing in weeks — our staff finally has one system that
            actually understands hospital workflows."
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-emerald-400/20 border border-emerald-300/30 grid place-items-center text-emerald-200 font-semibold">RK</div>
            <div>
              <div className="text-sm font-semibold">Dr. Rajesh Kapoor</div>
              <div className="text-xs text-emerald-200/70">Director, Sunrise Multispecialty Hospital</div>
            </div>
          </div>
        </div>

        <div className="relative text-xs text-emerald-200/60">
          © {new Date().getFullYear()} MediSuite — HIPAA / DPDP aligned enterprise SaaS
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold">MediSuite</span>
          </Link>
          <h1 className="font-display text-3xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Access your workspace to continue caring.
          </p>

          <form className="mt-8 space-y-4" onSubmit={submit}>
            <div>
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                data-testid="login-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@hospital.com"
                className="mt-1.5 h-11"
              />
            </div>
            <div>
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Password</Label>
                <button type="button" className="text-xs text-muted-foreground hover:text-foreground">Forgot?</button>
              </div>
              <Input
                id="password"
                data-testid="login-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 h-11"
              />
            </div>
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-300"
                   data-testid="login-error">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <Button
              type="submit"
              data-testid="login-submit-btn"
              disabled={loading}
              className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
            </Button>
          </form>

          <div className="mt-6">
            <div className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground mb-3">Try demo accounts</div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  data-testid={`demo-login-${a.label.toLowerCase().replace(/\s+/g,'-')}`}
                  onClick={() => quickLogin(a)}
                  className="text-left px-3 py-2 rounded-lg border border-border hover:border-emerald-400 hover:bg-emerald-50 transition-colors text-sm dark:hover:bg-emerald-500/10"
                >
                  <div className="font-semibold text-xs">{a.label}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{a.email}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 text-sm text-muted-foreground text-center">
            New here?{" "}
            <Link to="/register" data-testid="login-to-register" className="text-emerald-600 hover:text-emerald-700 font-semibold">
              Create workspace
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
