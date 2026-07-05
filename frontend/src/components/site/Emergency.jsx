import { motion } from "framer-motion";
import { Phone, Ambulance, ShieldPlus, HeartPulse, Clock } from "lucide-react";
import { HOSPITAL } from "@/lib/data";
import { Button } from "@/components/ui/button";

const items = [
  { icon: Ambulance, title: "24x7 Ambulance", desc: "ALS/BLS response across Muzaffarpur." },
  { icon: HeartPulse, title: "Trauma Care", desc: "Rapid triage, resus & stabilisation." },
  { icon: ShieldPlus, title: "Critical Care", desc: "Level-3 ICU with 24x7 intensivists." },
  { icon: Clock, title: "Round the Clock", desc: "Pharmacy, labs and imaging never sleep." },
];

export default function Emergency() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg"
          alt="Emergency ward"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-slate-950/40" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-600/95 px-3 py-1.5 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Emergency Ready 24x7
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight">
            Every second matters.
            <br />
            <span className="text-sky-300">We&apos;re ready when you need us most.</span>
          </h2>
          <p className="mt-5 text-slate-200/90 max-w-xl leading-relaxed">
            Our emergency team is on duty around the clock — cardiac, trauma, stroke,
            paediatric and obstetric. One call and our ambulance is at your doorstep.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`tel:${HOSPITAL.phoneTel}`} data-testid="emergency-call-btn">
              <Button className="h-12 px-6 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-xl shadow-red-600/30">
                <Phone className="w-4 h-4 mr-2" /> Call {HOSPITAL.phone}
              </Button>
            </a>
            <a
              href={`https://wa.me/${HOSPITAL.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              data-testid="emergency-whatsapp-btn"
            >
              <Button className="h-12 px-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white">
                WhatsApp Helpdesk
              </Button>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          {items.map((it, i) => (
            <motion.div
              key={it.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="rounded-2xl backdrop-blur-xl bg-white/10 border border-white/15 p-5 text-white"
            >
              <div className="w-11 h-11 rounded-xl bg-white/15 grid place-items-center">
                <it.icon className="w-5 h-5" />
              </div>
              <div className="mt-4 font-semibold">{it.title}</div>
              <p className="mt-1 text-sm text-slate-200/85">{it.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
