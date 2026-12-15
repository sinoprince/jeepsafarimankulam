"use client";

/** PayU hosted checkout needs a real browser form POST. */
export function submitPayUForm(action: string, fields: Record<string, string>) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = action;
  form.style.display = "none";
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export type PayuStart = { ok: true } | { ok: false; error: string };

/**
 * Ask the server for a fresh txnid + hash, then redirect to PayU.
 * Returns an error only when checkout could not be started; on success the
 * browser is already navigating away.
 */
export async function startPayuCheckout(ref: string): Promise<PayuStart> {
  try {
    const res = await fetch("/api/payments/payu/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        error: data?.error || "Could not start the payment.",
      };
    }
    if (
      typeof data?.action !== "string" ||
      !data.fields ||
      typeof data.fields !== "object"
    ) {
      return {
        ok: false,
        error:
          "Could not open the payment page. Please try again or pay at pickup.",
      };
    }
    submitPayUForm(data.action, data.fields as Record<string, string>);
    return { ok: true };
  } catch {
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
