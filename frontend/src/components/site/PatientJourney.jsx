import { motion } from "framer-motion";
import { JOURNEY } from "@/lib/data";

export default function PatientJourney() {
  return (
    <section className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Patient journey
          </div>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            A clear, guided path — from first call to full recovery.
          </h2>
        </div>

        <div className="mt-14 relative">
          <div className="hidden md:block absolute left-0 right-0 top-8 h-0.5 bg-gradient-to-r from-transparent via-[#0057B8]/30 to-transparent" />
          <div className="grid md:grid-cols-6 gap-6 md:gap-3">
            {JOURNEY.map((j, i) => (
              <motion.div
                key={j.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="relative text-center md:text-left"
              >
                <div className="mx-auto md:mx-0 w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md grid place-items-center font-display text-xl font-bold text-[#0057B8] dark:text-sky-400 relative z-10">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="mt-4 font-semibold text-slate-900 dark:text-white">{j.step}</div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{j.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
