"use client";

import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { replyToConversation } from "@/app/admin/(crm)/inbox/actions";

type State = { error?: string; ok?: boolean; dev?: boolean };
const initial: State = {};

const quickReplies = [
  "Namaskaram! How can we help with your Munnar trip?",
  "Yes, we have availability. Which date are you travelling?",
  "Our jeep safaris are private, with hotel pickup included.",
  "You can pay securely here: https://mankulam.online/pay",
];

export function ReplyForm({ conversationId }: { conversationId: string }) {
  const [state, formAction] = useActionState(replyToConversation, initial);
  const [body, setBody] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (state.ok) {
      setBody("");
      setTouched(false);
    }
  }, [state]);

  return (
    <form action={formAction} className="border-t border-forest/10 p-4">
      <input type="hidden" name="id" value={conversationId} />

      <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {quickReplies.map((reply) => (
          <button
            key={reply}
            type="button"
            onClick={() => {
              setBody(reply);
              setTouched(true);
            }}
            className="shrink-0 rounded-full border border-forest/15 px-2.5 py-1 text-[9px] font-medium text-moss transition hover:border-forest/30 hover:text-forest"
          >
            {reply.length > 38 ? `${reply.slice(0, 38)}…` : reply}
          </button>
        ))}
      </div>

      <textarea
        name="body"
        value={body}
        onChange={(event) => {
          setBody(event.target.value);
          setTouched(true);
        }}
        rows={3}
        required
        placeholder="Write a reply… sending will pause the bot for this guest."
        className="field resize-y text-[0.8rem]"
      />

      {state.error && (
        <p className="mt-2 rounded-xl bg-clay/10 px-3 py-2 text-[10px] leading-5 text-clay">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="mt-2 flex items-center gap-2 rounded-xl bg-sage/20 px-3 py-2 text-[10px] leading-5 text-forest">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {state.dev
            ? "Saved in dev mode — WhatsApp/Instagram credentials are not configured yet."
            : "Message sent. The bot is paused for this guest."}
        </p>
      )}

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[9px] leading-4 text-moss/70">
          Replies pause the bot so the guest gets a real person.
        </p>
        <SubmitButton
          className="btn btn-primary shrink-0 px-4 py-2.5 text-[10px]"
          pendingLabel="Sending…"
        >
          <Send className="h-3.5 w-3.5" /> Send reply
        </SubmitButton>
      </div>
      {touched && body.length > 1200 && (
        <p className="mt-1 text-right text-[9px] text-moss">{body.length} / 4000</p>
      )}
    </form>
  );
}
