"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Sparkles } from "lucide-react";
import kb from "@/data/chatbot-kb.json";
import { cn } from "@/utils/cn";
import { getLocal, setLocal } from "@/utils/storage";
import { useTypewriter } from "@/hooks/useTypewriter";

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  animate?: boolean;
};

const KEY = "oscar.chat.v1";

function pickAnswer(query: string) {
  const q = query.toLowerCase();
  let best = { score: 0, answer: "" };

  for (const item of kb as Array<{
    id: string;
    keywords: string[];
    answer: string;
  }>) {
    const score = item.keywords.reduce((acc, k) => acc + (q.includes(k) ? 1 : 0), 0);
    if (score > best.score) best = { score, answer: item.answer };
  }

  if (best.score >= 1) return best.answer;

  return "I can help with resumes, interview prep, roadmaps, study strategies, and choosing a career path. Try asking: “Make a roadmap for frontend in 3 months” or “How do I answer tell me about yourself?”";
}

async function askGemini(
  message: string,
  history: Array<{ role: "user" | "assistant"; text: string }>,
) {
  const res = await fetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
  if (!res.ok) {
    throw new Error("Gemini unavailable");
  }
  const data = (await res.json()) as { text?: string };
  if (!data.text) throw new Error("Empty AI response");
  return data.text;
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[color:var(--oscar-muted)] dark:bg-white/70 [animation-delay:-0.2s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[color:var(--oscar-muted)] dark:bg-white/70 [animation-delay:-0.1s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[color:var(--oscar-muted)] dark:bg-white/70" />
    </div>
  );
}

function Bubble({ msg, isLastAssistant }: { msg: Msg; isLastAssistant: boolean }) {
  const shouldType = msg.role === "assistant" && msg.animate && isLastAssistant;
  const typed = useTypewriter(msg.text, Boolean(shouldType), 70);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-6",
          msg.role === "user"
            ? "bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))] text-white shadow-lg shadow-indigo-500/20"
            : "border border-[color:var(--oscar-border)] bg-white/60 text-[color:var(--oscar-fg)] backdrop-blur-xl dark:border-white/10 dark:bg-white/8 dark:text-white/85",
        )}
      >
        {msg.role === "assistant" ? (
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[color:var(--oscar-muted)] dark:text-white/65">
            <Sparkles className="h-3.5 w-3.5" />
            OSCAR
          </div>
        ) : null}
        <div className="whitespace-pre-wrap">{msg.role === "assistant" ? typed : msg.text}</div>
      </div>
    </motion.div>
  );
}

export function ChatPanel() {
  const [messages, setMessages] = React.useState<Msg[]>([
    {
      id: "hello",
      role: "assistant",
      text: "Hi — I’m OSCAR. Ask me about resumes, interviews, roadmaps, study plans, or career choices.",
    },
  ]);
  const [text, setText] = React.useState("");
  const [typing, setTyping] = React.useState(false);

  const listRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const saved = getLocal<Msg[] | null>(KEY, null);
    if (saved && saved.length) setMessages(saved);
  }, []);

  React.useEffect(() => {
    setLocal(KEY, messages);
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  async function onSend() {
    const q = text.trim();
    if (!q || typing) return;
    setText("");

    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", text: q };
    setMessages((m) => [...m, userMsg]);

    setTyping(true);
    await new Promise((r) => setTimeout(r, 550));

    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    let answer = "";
    try {
      answer = await askGemini(q, history);
    } catch {
      answer = pickAnswer(q);
    }
    const assistantMsg: Msg = {
      id: crypto.randomUUID(),
      role: "assistant",
      text: answer,
      animate: true,
    };
    setMessages((m) => [...m, assistantMsg]);
    await new Promise((r) => setTimeout(r, 250));
    setTyping(false);
  }

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <div className="oscar-glass-strong flex min-h-[calc(100dvh-180px)] flex-col overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
        <div>
          <div className="text-sm font-bold text-[color:var(--oscar-fg)]">Chatbot</div>
          <div className="mt-0.5 text-xs text-[color:var(--oscar-muted)]">
            Offline AI simulation • keyword knowledge base
          </div>
        </div>
        <button
          className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/60 px-3 py-2 text-xs font-semibold text-[color:var(--oscar-muted)] hover:bg-white/70 dark:border-white/10 dark:bg-white/8 dark:text-white/70 dark:hover:bg-white/12"
          onClick={() => {
            const fresh: Msg[] = [
              {
                id: "hello",
                role: "assistant",
                text: "Hi — I’m OSCAR. Ask me about resumes, interviews, roadmaps, study plans, or career choices.",
              },
            ];
            setMessages(fresh);
            setLocal(KEY, fresh);
          }}
        >
          New chat
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <Bubble key={m.id} msg={m} isLastAssistant={m.id === lastAssistantId} />
          ))}
        </AnimatePresence>
        {typing ? (
          <div className="flex justify-start">
            <div className="rounded-3xl border border-[color:var(--oscar-border)] bg-white/60 px-4 py-3 text-sm text-[color:var(--oscar-fg)] backdrop-blur-xl dark:border-white/10 dark:bg-white/8 dark:text-white/80">
              <div className="mb-2 text-xs font-semibold text-[color:var(--oscar-muted)] dark:text-white/65">
                OSCAR is typing…
              </div>
              <TypingDots />
            </div>
          </div>
        ) : null}
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-end gap-3 rounded-3xl border border-[color:var(--oscar-border)] bg-white/60 p-3 backdrop-blur-xl dark:border-white/10 dark:bg-white/8">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void onSend();
              }
            }}
            placeholder="Ask OSCAR anything…"
            rows={1}
            className="max-h-28 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-[color:var(--oscar-fg)] outline-none placeholder:text-[color:var(--oscar-muted)] dark:text-white/90 dark:placeholder:text-white/45"
          />
          <button
            onClick={() => void onSend()}
            disabled={!text.trim() || typing}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))] text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
            aria-label="Send message"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
        <div className="mt-2 text-xs text-[color:var(--oscar-muted)] dark:text-white/45">
          Tip: Press Enter to send • Shift+Enter for a new line
        </div>
      </div>
    </div>
  );
}

