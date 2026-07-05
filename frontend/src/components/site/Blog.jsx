import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { BLOG } from "@/lib/data";

export default function Blog() {
  return (
    <section id="blog" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
              Health blog
            </div>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Expert insights, plain-language health.
            </h2>
          </div>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {BLOG.map((b, i) => (
            <motion.article
              key={b.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="group rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:-translate-y-0.5 hover:shadow-xl transition-all"
              data-testid={`blog-card-${i}`}
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={b.image}
                  alt={b.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3 text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-500/10 text-[#0057B8] dark:text-sky-400 font-medium">
                    {b.tag}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{b.date}</span>
                </div>
                <h3 className="mt-3 font-display font-semibold text-lg text-slate-900 dark:text-white leading-snug">
                  {b.title}
                </h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-3">{b.excerpt}</p>
                <div className="mt-4 inline-flex items-center text-sm font-medium text-[#0057B8] dark:text-sky-400">
                  Read article <ArrowUpRight className="w-4 h-4 ml-0.5" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
