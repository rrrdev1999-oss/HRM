import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { DEPARTMENTS } from "@/lib/data";

export default function Departments({ onBook }) {
  return (
    <section id="departments" className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
              Departments
            </div>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              20+ specialities. One trusted hospital.
            </h2>
          </div>
          <p className="max-w-md text-slate-600 dark:text-slate-400">
            From complex surgeries to preventive care, our super-specialist teams combine deep
            expertise with the latest medical technology.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {DEPARTMENTS.map((d, i) => (
            <motion.button
              key={d.name}
              onClick={() => onBook?.(d.name)}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: (i % 8) * 0.04 }}
              data-testid={`dept-card-${d.name.toLowerCase().replace(/\s+/g, "-")}`}
              className="text-left group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:shadow-xl hover:-translate-y-1 hover:border-[#0057B8]/40 dark:hover:border-sky-500/40 transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-50 to-blue-100 dark:from-sky-500/10 dark:to-blue-500/10 text-[#0057B8] dark:text-sky-400 grid place-items-center">
                <d.icon className="w-6 h-6" />
              </div>
              <div className="mt-4 font-semibold text-slate-900 dark:text-white">{d.name}</div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{d.desc}</p>
              <div className="mt-4 inline-flex items-center text-xs font-medium text-[#0057B8] dark:text-sky-400">
                Book consultation
                <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
