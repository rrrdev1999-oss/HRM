import { motion } from "framer-motion";
import { GraduationCap, Languages, CalendarClock, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DOCTORS } from "@/lib/data";

export default function Doctors({ onBook }) {
  return (
    <section id="doctors" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
              Meet our doctors
            </div>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Experienced super-specialists.
            </h2>
          </div>
          <p className="max-w-md text-slate-600 dark:text-slate-400">
            Book directly with senior consultants from Cardiology, Neurology, Orthopedics,
            Pediatrics, Gynecology and 15+ other departments.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {DOCTORS.map((d, i) => (
            <motion.article
              key={d.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
              className="group rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl hover:-translate-y-0.5 transition-all"
              data-testid={`doctor-card-${d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={d.image}
                  alt={d.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/70 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                  <div>
                    <div className="text-white font-semibold">{d.name}</div>
                    <div className="text-xs text-sky-200 flex items-center gap-1">
                      <Stethoscope className="w-3 h-3" /> {d.specialty}
                    </div>
                  </div>
                  <span className="bg-white/95 dark:bg-slate-100 text-slate-800 text-[10px] font-medium px-2 py-1 rounded-full">
                    {d.experience}
                  </span>
                </div>
              </div>
              <div className="p-5 space-y-2 text-sm">
                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                  <GraduationCap className="w-4 h-4 mt-0.5 text-[#0057B8] dark:text-sky-400" />
                  <span>{d.qualification}</span>
                </div>
                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                  <Languages className="w-4 h-4 mt-0.5 text-[#0057B8] dark:text-sky-400" />
                  <span>{d.languages.join(", ")}</span>
                </div>
                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                  <CalendarClock className="w-4 h-4 mt-0.5 text-[#0057B8] dark:text-sky-400" />
                  <span>{d.availability}</span>
                </div>
                <Button
                  onClick={onBook}
                  data-testid={`doctor-book-${d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className="w-full mt-3 rounded-full bg-[#0057B8] hover:bg-[#003f87] text-white h-10"
                >
                  Book Appointment
                </Button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
