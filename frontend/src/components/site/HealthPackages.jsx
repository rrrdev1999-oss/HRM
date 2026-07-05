import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PACKAGES } from "@/lib/data";

export default function HealthPackages({ onBook }) {
  return (
    <section id="packages" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Health check packages
          </div>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Preventive care that fits every family.
          </h2>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PACKAGES.map((p, i) => {
            const featured = i === 0;
            return (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
                className={`relative rounded-3xl border p-6 flex flex-col ${
                  featured
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-gradient-to-br dark:from-sky-500/20 dark:to-blue-600/10 dark:border-sky-500/30"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                }`}
                data-testid={`package-card-${p.name.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {featured && (
                  <span className="absolute -top-3 left-6 bg-emerald-500 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                    Most Popular
                  </span>
                )}
                <div className="text-sm opacity-80">{p.tests} tests</div>
                <div className="mt-1 font-display text-xl font-bold">{p.name}</div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-display font-bold">₹{p.price.toLocaleString("en-IN")}</span>
                  <span className={`text-xs ${featured ? "text-slate-300" : "text-slate-500 dark:text-slate-400"}`}>
                    /package
                  </span>
                </div>
                <ul className="mt-5 space-y-2 text-sm flex-1">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className={`w-4 h-4 mt-0.5 ${featured ? "text-emerald-400" : "text-emerald-600"}`} />
                      <span className={featured ? "text-slate-200" : "text-slate-600 dark:text-slate-300"}>{h}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={onBook}
                  data-testid={`package-book-${p.name.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`mt-6 rounded-full h-11 ${
                    featured
                      ? "bg-white text-slate-900 hover:bg-slate-100"
                      : "bg-[#0057B8] hover:bg-[#003f87] text-white"
                  }`}
                >
                  Book Now
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
