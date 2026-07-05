import { motion } from "framer-motion";
import { FACILITIES } from "@/lib/data";

export default function Facilities() {
  return (
    <section id="facilities" className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Facilities & infrastructure
          </div>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Built for critical care and comfort.
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Modular OTs, Level-3 ICU, NICU/PICU, MRI, CT and 24x7 pharmacy — everything a
            modern tertiary hospital should offer.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:auto-rows-[180px]">
          {FACILITIES.map((f, i) => (
            <motion.div
              key={f.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i % 8) * 0.05 }}
              className={`group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 ${
                i === 0 ? "sm:col-span-2 sm:row-span-2 md:row-span-2" : ""
              }`}
              data-testid={`facility-${f.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <img
                src={f.image}
                alt={f.name}
                className="w-full h-full object-cover min-h-[180px] group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <div className="text-white font-display text-lg font-semibold">{f.name}</div>
                <div className="text-[11px] text-sky-200 mt-0.5">IT Memorial Hospital</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
