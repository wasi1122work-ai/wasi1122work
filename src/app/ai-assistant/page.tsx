"use client";

import { useRef, useState, type FormEvent } from "react";
import { aiAsk } from "@/lib/api-client";
import { PageHeader } from "@/components/ui";
import Icon from "@/components/icons";

const SUGGESTED = [
  "What work did I do today?",
  "How many training sessions this month?",
  "Show all CPR sessions",
  "Generate my weekly report",
  "Summarize my monthly work",
  "Find important achievements",
  "Suggest best photos for social media",
];

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  source?: "ai" | "local";
}

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Assalam-o-Alaikum Wasi! Apne kaam ke baare mein kuch bhi poochein — aaj ki duty, is mahine ki trainings, ya weekly report. Main aapke apne records se jawab dunga.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setError("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    try {
      const res = await aiAsk(q);
      setMessages((m) => [...m, { role: "assistant", text: res.answer, source: res.source }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not get an answer.");
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Maaf karein — jawab nahi mil saka. Dobara koshish karein." },
      ]);
    } finally {
      setBusy(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  return (
    <div>
      <PageHeader
        title="AI Assistant"
        subtitle="Apne kaam se sawal poochein — journal, training aur reports se jawab."
      />

      <div className="card-pad mb-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Suggested questions</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED.map((q) => (
            <button key={q} type="button" onClick={() => ask(q)} disabled={busy} className="btn-ghost !min-h-9 !px-3 !py-1.5 text-xs">
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="card-pad mb-4 max-h-[55vh] space-y-4 overflow-y-auto">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-md bg-blue-600 text-white"
                  : "rounded-bl-md border border-white/10 bg-white/5 text-slate-100"
              }`}
            >
              {m.text}
              {m.role === "assistant" && m.source === "local" && (
                <p className="mt-2 border-t border-white/10 pt-2 text-xs text-slate-400">
                  Offline / manual mode — AI key set nahi hai, is liye jawab aapke apne records se banaya gaya hai. Koi key zaroori nahi.
                </p>
              )}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-400">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-sky-400 border-t-transparent align-middle" />{" "}
              Soch raha hoon…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          className="input flex-1"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Apna sawal likhein… e.g. What work did I do today?"
          aria-label="Ask the AI assistant"
        />
        <button type="submit" className="btn-primary" disabled={busy || !input.trim()}>
          <Icon name="ai" className="h-4 w-4" /> Ask
        </button>
      </form>
      <p className="mt-2 text-xs text-slate-500">
        AI sirf aapke apne records parh kar jawab deta hai — koi patient ya personal maloomat share nahi hoti.
      </p>
    </div>
  );
}
