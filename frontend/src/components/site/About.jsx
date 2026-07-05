import { motion } from "framer-motion";
import { FEATURES } from "@/lib/data";
import { Target, Eye, Heart } from "lucide-react";

const values = [
  { icon: Target, title: "Our Mission", desc: "To deliver compassionate, accessible and world-class multi-speciality healthcare to every family in Muzaffarpur and beyond." },
  { icon: Eye, title: "Our Vision", desc: "To be Bihar's most trusted patient-centric hospital known for clinical excellence and human warmth." },
  { icon: Heart, title: "Core Values", desc: "Compassion, integrity, transparency, safety and a relentless pursuit of clinical quality." },
];

export default function About() {
  return (
    <section id="about" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
              About IT Memorial
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              A hospital designed around <span className="text-[#16A34A]">people</span>, powered by <span className="text-[#0057B8] dark:text-sky-400">technology</span>.
            </h2>
            <p className="mt-5 text-slate-600 dark:text-slate-300 leading-relaxed">
              IT Memorial Hospital is a modern multi-speciality institution in Muzaffarpur committed to
              affordable, high-quality treatment. From complex surgeries to daily OPD, our 65+
              specialist doctors and 400+ care staff deliver evidence-based care in a warm,
              patient-first environment.
            </p>

            <div className="mt-8 grid sm:grid-cols-3 gap-4">
              {values.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900"
                >
                  <v.icon className="w-5 h-5 text-[#0057B8] dark:text-sky-400" />
                  <div className="mt-3 font-semibold text-sm">{v.title}</div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{v.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
              Why choose us
            </div>
            <h3 className="mt-3 text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
              Everything your family needs, under one roof.
            </h3>

            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="group relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:shadow-lg hover:-translate-y-0.5 hover:border-[#0057B8]/40 dark:hover:border-sky-500/40 transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-[#0057B8] dark:text-sky-400 grid place-items-center">
                    <f.icon className="w-5 h-5" />
                  </div>
                  <div className="mt-4 font-semibold">{f.title}</div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
