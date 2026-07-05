import { Phone, Clock, MapPin, ChevronRight } from "lucide-react";
import { HOSPITAL } from "@/lib/data";

export default function TopBar() {
  return (
    <div
      data-testid="top-bar"
      className="w-full bg-slate-900 text-slate-100 text-xs sm:text-[13px]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
        <div className="hidden md:flex items-center gap-5 text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-sky-400" /> Bhikhanpur, Muzaffarpur
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" /> Open 24 Hours
          </span>
        </div>
        <div className="flex items-center gap-3 ml-auto">
          <a
            data-testid="topbar-emergency-call"
            href={`tel:${HOSPITAL.phoneTel}`}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 transition-colors px-3 py-1.5 rounded-full font-medium"
          >
            <Phone className="w-3.5 h-3.5" /> Emergency {HOSPITAL.phone}
          </a>
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-1 text-slate-200 hover:text-white"
          >
            Patient Helpdesk <ChevronRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
