import { useState } from "react";
import { toast } from "sonner";
import { Plus, Facebook, Instagram, Youtube, Twitter, Linkedin, Mail } from "lucide-react";
import { HOSPITAL, NAV } from "@/lib/data";
import { subscribeNewsletter } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const subscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    try {
      setLoading(true);
      await subscribeNewsletter(email);
      toast.success("Subscribed! Watch out for health tips in your inbox.");
      setEmail("");
    } catch (err) {
      const msg = err?.response?.data?.detail || "Subscription failed.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0057B8] to-[#38BDF8] grid place-items-center">
              <Plus className="w-5 h-5 text-white" strokeWidth={3} />
            </div>
            <div className="leading-tight">
              <div className="text-white font-display font-bold">IT Memorial Hospital</div>
              <div className="text-xs text-slate-400">{HOSPITAL.hindi}</div>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-400 leading-relaxed">
            A multi-speciality hospital committed to affordable, world-class care for every
            family in Muzaffarpur and surrounding districts.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {[Facebook, Instagram, Youtube, Twitter, Linkedin].map((I, i) => (
              <a
                key={i}
                href="#"
                className="w-9 h-9 grid place-items-center rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                aria-label="Social link"
              >
                <I className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="text-white font-semibold text-sm">Explore</div>
          <ul className="mt-4 space-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="text-slate-400 hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <div className="text-white font-semibold text-sm">Get in touch</div>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>{HOSPITAL.phone}</li>
            <li>{HOSPITAL.email}</li>
            <li className="leading-relaxed">{HOSPITAL.address}</li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <div className="text-white font-semibold text-sm">Health tips in your inbox</div>
          <p className="mt-2 text-sm text-slate-400">
            Weekly, doctor-reviewed content. No spam, unsubscribe anytime.
          </p>
          <form onSubmit={subscribe} className="mt-4 flex gap-2" data-testid="newsletter-form">
            <Input
              data-testid="newsletter-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              placeholder="Enter your email"
              className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500 h-11"
            />
            <Button
              type="submit"
              disabled={loading}
              data-testid="newsletter-submit"
              className="h-11 px-4 rounded-md bg-[#0057B8] hover:bg-[#003f87] text-white"
            >
              <Mail className="w-4 h-4 mr-2" /> {loading ? "..." : "Join"}
            </Button>
          </form>
        </div>
      </div>

      <div className="border-t border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>© {new Date().getFullYear()} IT Memorial Hospital. All rights reserved.</div>
          <div className="flex items-center gap-5">
            <a href="#" className="hover:text-slate-300">Privacy</a>
            <a href="#" className="hover:text-slate-300">Terms</a>
            <a href="#" className="hover:text-slate-300">Careers</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
