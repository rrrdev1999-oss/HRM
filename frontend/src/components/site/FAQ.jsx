import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQS } from "@/lib/data";

export default function FAQ() {
  return (
    <section className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Frequently asked questions
          </div>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Answers to what patients ask us most.
          </h2>
        </div>

        <div className="mt-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-none px-5">
                <AccordionTrigger
                  data-testid={`faq-trigger-${i}`}
                  className="text-left font-semibold text-slate-900 dark:text-white py-5"
                >
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 dark:text-slate-300 pb-5 pr-4">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
