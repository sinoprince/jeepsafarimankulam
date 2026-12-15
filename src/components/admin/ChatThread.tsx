"use client";

import { useEffect, useRef } from "react";
import { formatDateTime } from "@/lib/dates";

export type ChatMessage = {
  id: string;
  direction: string;
  body: string;
  createdAt: Date | string;
};

export function ChatThread({ messages }: { messages: ChatMessage[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center px-6 text-center text-[11px] leading-5 text-moss">
        No messages yet. When the guest writes again, the thread will appear here.
      </div>
    );
  }

  return (
    <div className="max-h-[62vh] space-y-3 overflow-y-auto px-4 py-5 sm:px-5">
      {messages.map((message) => {
        const out = message.direction === "out";
        return (
          <div key={message.id} className={`flex ${out ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[0.78rem] leading-6 ${
                out
                  ? "rounded-br-md bg-forest text-cream"
                  : "rounded-bl-md bg-cream-deep text-forest"
              }`}
            >
              <p className="whitespace-pre-wrap break-words">{message.body}</p>
              <p
                className={`mt-1.5 text-[8px] uppercase tracking-[0.08em] ${
                  out ? "text-cream/40" : "text-moss/60"
                }`}
              >
                {out ? "You" : "Guest"} · {formatDateTime(message.createdAt)}
              </p>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
