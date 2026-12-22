"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { waLink } from "@/lib/site";

type ChatMessage = {
  id: string;
  direction: string;
  body: string;
  createdAt: string;
};

const SESSION_KEY = "mankulam-chat-session";

const QUICK_REPLIES = [
  { label: "Safari prices", message: "Safari prices" },
  { label: "Book a trip", message: "Book a trip" },
  { label: "Talk to a human", message: "Talk to a human" },
];

function createSessionId(): string {
  try {
    const saved = window.localStorage.getItem(SESSION_KEY);
    if (saved && /^[a-zA-Z0-9-]{16,80}$/.test(saved)) return saved;
  } catch {
    // localStorage can be unavailable in private modes; keep a live session.
  }
  const id =
    window.crypto?.randomUUID?.() ||
    `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    window.localStorage.setItem(SESSION_KEY, id);
  } catch {
    // The chat still works for this page view.
  }
  return id;
}

function sameMessages(current: ChatMessage[], next: ChatMessage[]): boolean {
  return (
    current.length === next.length &&
    current.every((message, index) => message.id === next[index]?.id)
  );
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function renderBody(body: string) {
  return body.split(/(https?:\/\/[^\s]+)/g).map((part, index) =>
    /^https?:\/\//i.test(part) ? (
      <a
        key={index}
        href={part}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2"
      >
        {part}
      </a>
    ) : (
      <span key={index}>{part}</span>
    )
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const busyRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSessionId(createSessionId());
  }, []);

  const refresh = useCallback(async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(sessionId)}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.messages)) {
        setMessages((current) =>
          sameMessages(current, data.messages) ? current : data.messages
        );
      }
      setPaused(Boolean(data.paused));
    } catch {
      // Keep the current thread; the next poll can recover.
    } finally {
      setLoaded(true);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!open || !sessionId) return;
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible" && !busyRef.current) {
        void refresh();
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [open, sessionId, refresh]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    // Only pull up the keyboard on larger screens; phone users should see
    // the welcome and quick replies first.
    const timer = window.matchMedia("(min-width: 640px)").matches
      ? window.setTimeout(() => inputRef.current?.focus(), 80)
      : 0;
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, open, busy]);

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || busyRef.current || !sessionId) return;

    busyRef.current = true;
    setBusy(true);
    setError("");
    setInput("");
    const optimistic: ChatMessage = {
      id: `local-${Date.now()}`,
      direction: "in",
      body: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, optimistic]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, text }),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not send that message. Please try again.");
        setMessages((current) => current.filter((message) => message.id !== optimistic.id));
        setInput(text);
        return;
      }
      if (Array.isArray(data.messages)) setMessages(data.messages);
      setPaused(Boolean(data.paused));
      setLoaded(true);
    } catch {
      setError("Could not reach the concierge. Check your connection or use WhatsApp.");
      setMessages((current) => current.filter((message) => message.id !== optimistic.id));
      setInput(text);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mankulam-chat-panel"
        aria-label={open ? "Close the concierge chat" : "Chat with the Mankulam concierge"}
        className="chat-fab group fixed z-50 flex items-center gap-2.5 rounded-full bg-forest py-2.5 pl-2.5 pr-4 text-cream shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] transition hover:bg-forest-soft"
      >
        <span className="relative grid h-10 w-10 place-items-center rounded-full bg-gold text-forest">
          {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
          {!open && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-[#67d99a]" />
          )}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-[8px] font-bold uppercase tracking-[0.16em] text-gold">
            Website concierge
          </span>
          <span className="block text-xs font-semibold">
            {open ? "Close chat" : "Ask us anything"}
          </span>
        </span>
      </button>

      {open && (
        <div
          id="mankulam-chat-panel"
          role="dialog"
          aria-label="Mankulam concierge chat"
          className="chat-panel fixed z-50 flex flex-col overflow-hidden rounded-3xl border border-forest/10 bg-cream shadow-[0_30px_80px_-24px_rgba(0,0,0,0.55)] sm:w-[380px]"
        >
          <div className="flex items-center justify-between gap-3 bg-forest px-4 py-3.5 text-cream">
            <div className="flex items-center gap-2.5">
              <span className="relative grid h-9 w-9 place-items-center rounded-full bg-white/10">
                <MessageCircle className="h-4 w-4" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-[#67d99a]" />
              </span>
              <div>
                <p className="text-[0.82rem] font-semibold">Mankulam concierge</p>
                <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-cream/50">
                  Local team · instant replies
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid h-11 w-11 place-items-center rounded-full text-cream/60 transition hover:bg-white/10 hover:text-cream"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {paused && (
            <div className="border-b border-gold/30 bg-gold/10 px-4 py-2 text-[10px] leading-4 text-forest">
              A team member has joined this chat. Replies may take a few minutes.
            </div>
          )}

          <div
            className="min-h-[9rem] flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 py-4"
            aria-live="polite"
          >
            {!loaded ? (
              <p className="py-6 text-center text-[10px] text-moss">Opening the concierge…</p>
            ) : messages.length === 0 ? (
              <div className="rounded-2xl rounded-bl-md bg-cream-deep px-3.5 py-3 text-[0.78rem] leading-6 text-forest">
                <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-clay">
                  <Sparkles className="h-3 w-3" /> Namaskaram
                </p>
                <p className="mt-1.5">
                  I can share safari prices, help you book, or connect you with our local team.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((reply) => (
                    <button
                      key={reply.label}
                      type="button"
                      onClick={() => void send(reply.message)}
                      className="inline-flex min-h-10 items-center rounded-full border border-forest/15 bg-[#fffdf8] px-3 py-1.5 text-[11px] font-semibold text-forest transition hover:border-forest/40 hover:bg-cream"
                    >
                      {reply.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => {
                const mine = message.direction === "in";
                return (
                  <div
                    key={message.id}
                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[0.78rem] leading-6 ${
                        mine
                          ? "rounded-br-md bg-forest text-cream"
                          : "rounded-bl-md bg-cream-deep text-forest"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">
                        {renderBody(message.body)}
                      </p>
                      <p
                        className={`mt-1 text-[8px] uppercase tracking-[0.08em] ${
                          mine ? "text-cream/40" : "text-moss/60"
                        }`}
                      >
                        {formatTime(message.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}

            {busy && (
              <div className="flex justify-start" aria-label="The concierge is typing">
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-cream-deep px-3.5 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-moss [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-moss [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-moss" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-forest/10 bg-[#fffdf8] px-3 py-2.5">
            {error && (
              <p className="mb-2 rounded-lg bg-clay/10 px-2 py-1.5 text-[10px] leading-4 text-clay">
                {error}
              </p>
            )}
            <form onSubmit={onSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1000}
                placeholder={paused ? "Message the team…" : "Ask about safaris, prices…"}
                aria-label="Your message"
                className="field h-11 flex-1 text-sm"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send message"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-forest text-cream transition hover:bg-forest-soft disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between gap-2 px-1">
              <p className="text-[8px] text-moss/70">
                Automated concierge · a human can join
              </p>
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-1 py-1 text-[10px] font-semibold text-forest transition hover:text-clay"
              >
                WhatsApp <ArrowUpRight className="h-2.5 w-2.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
