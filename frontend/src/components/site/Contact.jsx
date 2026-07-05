import { useState } from "react";
import { toast } from "sonner";
import { Phone, MapPin, Mail, Clock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HOSPITAL } from "@/lib/data";
import { submitContact } from "@/lib/api";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill name, email and message.");
      return;
    }
    try {
      setLoading(true);
      await submitContact(form);
      toast.success("Message received. Our helpdesk will call you shortly.");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      toast.error("Could not send. Please call the helpdesk instead.");
    } finally {
      setLoading(false);
    }
  };

  const info = [
    { icon: MapPin, title: "Address", value: HOSPITAL.address },
    { icon: Phone, title: "Phone", value: HOSPITAL.phone },
    { icon: Mail, title: "Email", value: HOSPITAL.email },
    { icon: Clock, title: "Emergency", value: "Open 24 x 7 x 365" },
  ];

  return (
    <section id="contact" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <div className="text-sm font-medium text-[#0057B8] dark:text-sky-400 tracking-wide uppercase">
            Contact us
          </div>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            We&apos;re here, whenever you need us.
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            For emergencies call <strong>{HOSPITAL.phone}</strong>. For OPD &amp; general queries, leave a message and we&apos;ll get back within a few hours.
          </p>

          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            {info.map((it) => (
              <div
                key={it.title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-[#0057B8] dark:text-sky-400 grid place-items-center shrink-0">
                  <it.icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{it.title}</div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">{it.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <iframe
              title="IT Memorial Hospital Map"
              src="https://www.google.com/maps?q=Bhikhanpur+Muzaffarpur+Bihar+842004&output=embed"
              width="100%"
              height="280"
              loading="lazy"
              style={{ border: 0 }}
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={submit}
            data-testid="contact-form"
            className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Full name</label>
                <Input
                  data-testid="contact-name"
                  value={form.name}
                  onChange={onChange("name")}
                  placeholder="Your name"
                  className="mt-1 h-11"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Email</label>
                <Input
                  data-testid="contact-email"
                  type="email"
                  value={form.email}
                  onChange={onChange("email")}
                  placeholder="you@example.com"
                  className="mt-1 h-11"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Phone</label>
                <Input
                  data-testid="contact-phone"
                  value={form.phone}
                  onChange={onChange("phone")}
                  placeholder="+91 ..."
                  className="mt-1 h-11"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Subject</label>
                <Input
                  data-testid="contact-subject"
                  value={form.subject}
                  onChange={onChange("subject")}
                  placeholder="Appointment enquiry"
                  className="mt-1 h-11"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Message</label>
              <Textarea
                data-testid="contact-message"
                value={form.message}
                onChange={onChange("message")}
                rows={5}
                placeholder="Write your query here..."
                className="mt-1"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              data-testid="contact-submit"
              className="mt-5 h-11 px-6 rounded-full bg-[#0057B8] hover:bg-[#003f87] text-white"
            >
              <Send className="w-4 h-4 mr-2" /> {loading ? "Sending..." : "Send Message"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
