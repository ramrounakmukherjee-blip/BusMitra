import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, Languages, Send, Sparkles } from "lucide-react";
import { languages } from "../data/transitData";
import { answerQuery, buildTransitContext } from "../lib/assistant";
import { askServerAI } from "../lib/api";

const QUICK_PROMPTS = [
  { label: "Fastest & fewer transfers", query: "Fastest route with fewer transfers from Howrah Station to Gariahat" },
  { label: "Analyze crowded stops", query: "Which stops are crowded right now?" },
  { label: "Explain my route", query: "Explain my route" },
  { label: "Any delays?", query: "Any delays right now?" },
];

export default function AIAssistant({ seed }) {
  const [lang, setLang] = useState("en");
  const [messages, setMessages] = useState(() => [
    { role: "assistant", ...answerQuery("hello", "en") },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastQuery, setLastQuery] = useState("");
  const endRef = useRef(null);
  const lastSeed = useRef(0);
  const busyRef = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function send(raw) {
    const text = (raw ?? input).trim();
    if (!text || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setInput("");
    setLastQuery(text);
    setMessages((m) => [...m, { role: "user", text }]);

    const local = answerQuery(text, lang);
    let reply = local;
    const remote = await askServerAI(text, lang, buildTransitContext());
    if (remote) reply = { text: remote, options: local.options };

    setMessages((m) => [...m, { role: "assistant", ...reply }]);
    busyRef.current = false;
    setBusy(false);
  }

  useEffect(() => {
    if (seed && seed.nonce !== lastSeed.current) {
      lastSeed.current = seed.nonce;
      send(seed.query);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  function changeLang(code) {
    if (code === lang) return;
    setLang(code);
    if (lastQuery) {
      const regenerated = answerQuery(lastQuery, code);
      setMessages((m) => {
        const idx = m.map((x) => x.role).lastIndexOf("assistant");
        if (idx === -1) return [...m, { role: "assistant", ...regenerated }];
        const next = [...m];
        next[idx] = { role: "assistant", ...regenerated };
        return next;
      });
    } else {
      setMessages([{ role: "assistant", ...answerQuery("hello", code) }]);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-50">
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25">
            <Sparkles size={19} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold tracking-tight text-slate-900">
              BusMitra AI Assistant
            </div>
            <div className="text-[11px] text-slate-500">
              Grounded in route, crowd and fare data · explains in plain language
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <span className="px-1 text-slate-400">
              <Languages size={13} />
            </span>
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => changeLang(l.code)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  lang === l.code
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-500 hover:bg-white hover:text-slate-800"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5">
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="fade-up flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-emerald-600 px-4 py-2.5 text-[13px] font-medium text-white shadow-sm shadow-emerald-600/20">
                  {m.text}
                </div>
              </div>
            ) : (
              <div key={i} className="fade-up flex items-start gap-2.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <Sparkles size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 text-[13px] leading-relaxed text-slate-700 shadow-sm">
                    <div className="whitespace-pre-line">{m.text}</div>
                    {m.options?.length ? <RouteOptions options={m.options} /> : null}
                  </div>
                  <div className="mt-1 pl-1 text-[10px] text-slate-400">
                    BusMitra AI · demo transit data
                  </div>
                </div>
              </div>
            )
          )}

          {busy && (
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <Sparkles size={14} />
              </div>
              <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-slate-400"
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto max-w-3xl">
          <div className="scrollbar-thin mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q.label}
                onClick={() => send(q.query)}
                disabled={busy}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
              >
                {q.label}
              </button>
            ))}
          </div>
          <div className="flex items-end gap-2">
            <div className="relative flex-1">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Ask about routes, transfers, crowding or fares…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-10 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/15"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 text-[10px] text-slate-400 sm:flex">
                <CornerDownLeft size={10} /> Enter
              </span>
            </div>
            <button
              onClick={() => send()}
              disabled={!input.trim() || busy}
              className="flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 transition hover:bg-emerald-700 disabled:opacity-40"
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </div>
          <div className="mt-1.5 text-center text-[10px] text-slate-400">
            Answers use simulated GTFS data · switch language anytime with EN / हिन्दी / বাংলা
          </div>
        </div>
      </div>
    </div>
  );
}

function RouteOptions({ options }) {
  return (
    <div className="mt-2.5 space-y-1.5">
      {options.map((o) => (
        <div
          key={o.id}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2"
        >
          {o.legs.map((leg, i) => (
            <span key={i} className="inline-flex items-center gap-1">
              {i > 0 && <span className="text-[10px] text-slate-300">›</span>}
              <span className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-700 ring-1 ring-slate-200">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: leg.color }}
                />
                {leg.routeCode}
              </span>
            </span>
          ))}
          <span className="ml-auto text-[10px] font-bold text-slate-800">
            {o.totalMinutes} min
          </span>
          <span className="text-[10px] text-slate-400">
            ₹{o.fare} · {o.transfers ? `${o.transfers} transfer${o.transfers > 1 ? "s" : ""}` : "direct"}
          </span>
        </div>
      ))}
    </div>
  );
}
