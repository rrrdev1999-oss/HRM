import { INSURANCE } from "@/lib/data";
import { ShieldCheck } from "lucide-react";

export default function Insurance() {
  return (
    <section className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-10">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="md:w-1/3">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-3 py-1 text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> Cashless facility
              </div>
              <h3 className="mt-3 text-xl font-display font-bold text-slate-900 dark:text-white">
                Empanelled with 40+ insurance & government schemes.
              </h3>
            </div>
            <div className="md:w-2/3 overflow-hidden mask-fade-r">
              <div className="marquee whitespace-nowrap">
                {[...INSURANCE, ...INSURANCE].map((n, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center h-10 px-4 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
