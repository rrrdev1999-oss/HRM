import { useState } from "react";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { GALLERY } from "@/lib/data";
import { X } from "lucide-react";

export default function Gallery() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  return (
    <section id="gallery" className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Gallery
          </div>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Step inside IT Memorial.
          </h2>
        </div>

        <div className="mt-12 columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {GALLERY.map((src, i) => (
            <motion.button
              key={src}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i % 6) * 0.05 }}
              onClick={() => {
                setActive(i);
                setOpen(true);
              }}
              data-testid={`gallery-img-${i}`}
              className="block w-full rounded-2xl overflow-hidden break-inside-avoid group border border-slate-200 dark:border-slate-800 relative"
            >
              <img
                src={src}
                alt={`Hospital ${i + 1}`}
                className="w-full h-auto group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-none">
          <DialogTitle className="sr-only">Hospital gallery image</DialogTitle>
          <button
            onClick={() => setOpen(false)}
            className="absolute top-3 right-3 z-10 w-9 h-9 grid place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </button>
          <img src={GALLERY[active]} alt="Gallery" className="w-full max-h-[80vh] object-contain bg-black" />
        </DialogContent>
      </Dialog>
    </section>
  );
}
