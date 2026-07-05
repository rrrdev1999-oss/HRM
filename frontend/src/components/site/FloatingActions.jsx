import { Bot, Phone } from "lucide-react";
import { HOSPITAL } from "@/lib/data";

export default function FloatingActions({ onOpenChat }) {
  return (
    <>
      {/* WhatsApp / Emergency Call - bottom left */}
      <a
        href={`tel:${HOSPITAL.phoneTel}`}
        data-testid="fab-emergency"
        className="fixed z-40 left-4 sm:left-6 bottom-5 sm:bottom-6 relative"
        aria-label="Emergency call"
      >
        <div className="relative pulse-ring">
          <div className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 grid place-items-center shadow-xl shadow-red-500/30 text-white">
            <Phone className="w-5 h-5" />
          </div>
        </div>
      </a>

      {/* WhatsApp */}
      <a
        href={`https://wa.me/${HOSPITAL.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        data-testid="fab-whatsapp"
        className="fixed z-40 left-4 sm:left-6 bottom-24 w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-600 grid place-items-center shadow-xl shadow-emerald-500/30 text-white"
        aria-label="WhatsApp"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M20.52 3.449C12.831-3.984 0 1.472 0 12.05c0 2.114.554 4.176 1.607 5.987L0 24l6.155-1.614a11.87 11.87 0 0 0 5.897 1.501C22.63 23.887 27.98 11.06 20.52 3.449zM12.05 21.785h-.005a9.87 9.87 0 0 1-5.03-1.378l-.36-.214-3.67.962.98-3.575-.235-.37A9.86 9.86 0 0 1 2.16 12.05c0-8.837 10.78-13.263 17.026-7.017 6.246 6.246 1.774 17.752-7.136 17.752z"/>
        </svg>
      </a>

      {/* AI Chat - bottom right */}
      <button
        onClick={onOpenChat}
        data-testid="fab-ai-chat"
        aria-label="Open AI health assistant"
        className="fixed z-40 right-4 sm:right-6 bottom-5 sm:bottom-6 group"
      >
        <div className="flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-gradient-to-br from-[#0057B8] to-[#003f87] text-white shadow-xl shadow-blue-600/30 hover:scale-[1.03] transition-transform">
          <div className="w-10 h-10 rounded-full bg-white/15 grid place-items-center">
            <Bot className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="text-[11px] text-sky-200 leading-none">Ask</div>
            <div className="text-sm font-semibold leading-tight">Aarogya AI</div>
          </div>
        </div>
      </button>
    </>
  );
}
