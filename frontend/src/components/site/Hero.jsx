import { motion } from "framer-motion";
import { Phone, Calendar, Search, ShieldCheck, Ambulance, Activity, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOSPITAL } from "@/lib/data";

const trust = [
  "24x7 Emergency",
  "Multi-Speciality",
  "Experienced Doctors",
  "Advanced Technology",
];

export default function Hero({ onBook }) {
  return (
    <section id="home" className="relative overflow-hidden hero-radial">
      <div className="absolute inset-0 bg-grid opacity-60 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-16 pb-16 lg:pb-24 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center relative">
        {/* Left */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-sm"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            NABL-accredited lab • 24x7 Emergency Ready
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Advanced Healthcare
            <br />
            <span className="text-[#0057B8] dark:text-sky-400">for Every Family.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-5 text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed"
          >
            Delivering compassionate, affordable and technology-driven healthcare with
            experienced super-specialist doctors, advanced medical facilities and 24x7
            emergency care — right here in Muzaffarpur.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button
              data-testid="hero-book-btn"
              onClick={onBook}
              className="h-12 px-6 rounded-full bg-[#0057B8] hover:bg-[#003f87] text-white shadow-lg shadow-blue-600/25"
            >
              <Calendar className="w-4 h-4 mr-2" /> Book Appointment
            </Button>
            <a href={`tel:${HOSPITAL.phoneTel}`} data-testid="hero-emergency-btn">
              <Button className="h-12 px-6 rounded-full bg-[#DC2626] hover:bg-red-700 text-white shadow-lg shadow-red-600/25">
                <Phone className="w-4 h-4 mr-2" /> Emergency Call
              </Button>
            </a>
            <a href="#doctors" data-testid="hero-find-doctor">
              <Button variant="outline" className="h-12 px-6 rounded-full border-slate-300 dark:border-slate-700">
                <Search className="w-4 h-4 mr-2" /> Find a Doctor
              </Button>
            </a>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-8 grid grid-cols-2 sm:flex flex-wrap gap-x-6 gap-y-2"
          >
            {trust.map((t) => (
              <li key={t} className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> {t}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Right */}
        <div className="lg:col-span-6 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="relative rounded-3xl overflow-hidden shadow-2xl shadow-slate-900/20 border border-white/50 dark:border-slate-800"
          >
            <img
              src="https://images.pexels.com/photos/668300/pexels-photo-668300.jpeg"
              alt="Modern hospital building"
              className="w-full h-[380px] sm:h-[460px] lg:h-[560px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/60 via-slate-950/10 to-transparent" />
            <div className="absolute top-4 left-4 rounded-full bg-white/90 dark:bg-slate-900/85 backdrop-blur px-3 py-1.5 text-xs font-medium inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              LIVE • Emergency Available
            </div>
          </motion.div>

          {/* Floating cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden sm:block absolute -left-4 lg:-left-10 bottom-8 glass-card rounded-2xl p-4 pr-6 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-red-100 text-red-600 grid place-items-center">
                <Ambulance className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">Ambulance</div>
                <div className="font-semibold text-sm">24x7 On-Call</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden sm:block absolute right-2 top-14 glass-card rounded-2xl p-4 pr-6 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 grid place-items-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">ICU + OT</div>
                <div className="font-semibold text-sm">Level-3 Critical Care</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="hidden md:block absolute -right-4 lg:-right-8 -bottom-8 glass-card rounded-2xl p-4 pr-6 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-600 grid place-items-center">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">Patient Rating</div>
                <div className="font-semibold text-sm">4.9 ★ • 12k+ reviews</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
