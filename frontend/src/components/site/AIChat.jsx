import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { streamChat } from "@/lib/api";

function newSessionId() {
  return "sess-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const SUGGESTIONS = [
  "I have chest pain, which department should I visit?",
  "Do you offer painless delivery?",
  "How can I book an MRI scan?",
  "What is the cost of executive health checkup?",
];

export default function AIChat({ open, onOpenChange }) {
  const [sessionId] = useState(newSessionId);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste 🙏 I'm Aarogya, IT Memorial's AI health assistant. Tell me your symptoms or ask about our departments, doctors and services.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: msg }, { role: "assistant", content: "" }]);
    setBusy(true);
    try {
      await streamChat({
        sessionId,
        message: msg,
        onDelta: (delta) => {
          setMessages((m) => {
            const last = m[m.length - 1];
            if (!last || last.role !== "assistant") return m;
            const updated = { ...last, content: last.content + delta };
            return [...m.slice(0, -1), updated];
          });
        },
        onDone: () => setBusy(false),
      });
    } catch (e) {
      setMessages((m) => {
        const last = m[m.length - 1];
        const errMsg = {
          role: "assistant",
          content:
            "Sorry, I couldn't reach the server. For urgent help, please call +91 93345 00482.",
        };
        if (last?.role === "assistant") return [...m.slice(0, -1), errMsg];
        return [...m, errMsg];
      });
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0 w-full sm:max-w-md flex flex-col">
        <SheetHeader className="p-5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-[#0057B8] to-[#003f87] text-white">
          <SheetTitle className="text-white flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-white/15 grid place-items-center">
              <Bot className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg">Aarogya</div>
              <div className="text-xs text-sky-200 font-normal">AI Health Assistant</div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50 dark:bg-slate-950">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${
                  m.role === "user"
                    ? "bg-slate-800 text-white"
                    : "bg-white dark:bg-slate-800 text-[#0057B8] dark:text-sky-400 border border-slate-200 dark:border-slate-700"
                }`}
              >
                {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-[#0057B8] text-white rounded-tr-sm"
                    : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-tl-sm"
                }`}
              >
                {m.content || (busy && i === messages.length - 1 ? "…" : "")}
              </div>
            </div>
          ))}
          <div ref={endRef} />

          {messages.length === 1 && (
            <div className="pt-2">
              <div className="text-[11px] uppercase tracking-wide text-slate-500 mb-2">Try asking</div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-xs rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 hover:border-[#0057B8]/50"
                  >
                    <Sparkles className="w-3 h-3 inline mr-1 text-[#0057B8] dark:text-sky-400" />
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2"
          >
            <Input
              data-testid="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, doctors, appointments…"
              className="h-11"
            />
            <Button
              type="submit"
              disabled={busy || !input.trim()}
              data-testid="chat-send"
              className="h-11 px-4 rounded-md bg-[#0057B8] hover:bg-[#003f87] text-white"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <div className="mt-2 text-[10px] text-slate-500">
            AI assistant • Not a substitute for a doctor. For emergencies call +91 93345 00482.
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
