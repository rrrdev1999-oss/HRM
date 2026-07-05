import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, Award } from "lucide-react";
import { TESTIMONIALS, AWARDS } from "@/lib/data";

export default function Testimonials() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % TESTIMONIALS.length), 5500);
    return () => clearInterval(id);
  }, []);

  const t = TESTIMONIALS[idx];

  return (
    <section className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Voices of our patients
          </div>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Trusted by 12,000+ families across Bihar.
          </h2>

          <div className="mt-8 relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 min-h-[220px]">
            <Quote className="w-8 h-8 text-[#0057B8]/20 dark:text-sky-400/30" />
            <AnimatePresence mode="wait">
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4 }}
              >
                <p className="mt-2 text-lg text-slate-700 dark:text-slate-200 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-6 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{t.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{t.role}</div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-4 flex gap-1.5">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                data-testid={`testimonial-dot-${i}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === idx ? "w-8 bg-[#0057B8] dark:bg-sky-400" : "w-3 bg-slate-300 dark:bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Awards & recognition
          </div>
          <h3 className="mt-2 text-2xl font-display font-semibold text-slate-900 dark:text-white">
            Certified excellence.
          </h3>
          <div className="mt-6 space-y-3">
            {AWARDS.map((a, i) => (
              <motion.div
                key={a.title}
                initial={{ opacity: 0, x: 10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 grid place-items-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white text-sm">{a.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{a.org}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
