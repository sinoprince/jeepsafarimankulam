"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { loginAction, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <div>
        <label htmlFor="admin-email" className="field-label">
          Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            placeholder="owner@mankulam.online"
            className="field pl-10"
          />
        </div>
      </div>

      <div>
        <label htmlFor="admin-password" className="field-label">
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Your password"
            className="field px-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-moss transition hover:text-forest"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {state.error && (
        <p className="rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] font-medium leading-5 text-clay">
          {state.error}
        </p>
      )}

      <SubmitButton className="btn btn-primary w-full py-3.5" pendingLabel="Signing in…">
        <ShieldCheck className="h-4 w-4" /> Sign in to the owner&apos;s desk
      </SubmitButton>

      <p className="text-center text-[10px] leading-5 text-moss">
        Authorised access only. Sessions are signed and expire after seven days.
      </p>
    </form>
  );
}
