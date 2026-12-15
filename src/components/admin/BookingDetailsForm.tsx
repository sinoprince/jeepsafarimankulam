"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { updateBookingDetails } from "@/app/admin/(crm)/bookings/actions";

type State = { error?: string; ok?: boolean };

const initial: State = {};

export function BookingDetailsForm({
  booking,
}: {
  booking: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    travelDate: string;
    slot: string | null;
    adults: number;
    children: number;
    jeeps: number;
    pickup: string | null;
    notes: string | null;
    amount: number;
  };
}) {
  const [state, formAction] = useActionState(updateBookingDetails, initial);

  return (
    <form action={formAction} className="space-y-4 p-5">
      <input type="hidden" name="id" value={booking.id} />

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="bd-name" className="field-label">
            Guest name
          </label>
          <input id="bd-name" name="name" defaultValue={booking.name} className="field" required />
        </div>
        <div>
          <label htmlFor="bd-phone" className="field-label">
            Mobile
          </label>
          <input
            id="bd-phone"
            name="phone"
            defaultValue={booking.phone}
            className="field"
            inputMode="tel"
            required
          />
        </div>
        <div>
          <label htmlFor="bd-email" className="field-label">
            Email
          </label>
          <input
            id="bd-email"
            name="email"
            type="email"
            defaultValue={booking.email || ""}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="bd-date" className="field-label">
            Travel date
          </label>
          <input
            id="bd-date"
            name="travelDate"
            type="date"
            defaultValue={booking.travelDate}
            className="field"
            required
          />
        </div>
        <div>
          <label htmlFor="bd-slot" className="field-label">
            Start / slot
          </label>
          <input
            id="bd-slot"
            name="slot"
            defaultValue={booking.slot || ""}
            placeholder="e.g. Sunrise (4–5 am)"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="bd-pickup" className="field-label">
            Pickup / stay
          </label>
          <input
            id="bd-pickup"
            name="pickup"
            defaultValue={booking.pickup || ""}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="bd-adults" className="field-label">
            Adults
          </label>
          <input
            id="bd-adults"
            name="adults"
            type="number"
            min={1}
            max={30}
            defaultValue={booking.adults}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="bd-children" className="field-label">
            Children
          </label>
          <input
            id="bd-children"
            name="children"
            type="number"
            min={0}
            max={20}
            defaultValue={booking.children}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="bd-jeeps" className="field-label">
            Jeeps
          </label>
          <input
            id="bd-jeeps"
            name="jeeps"
            type="number"
            min={1}
            max={10}
            defaultValue={booking.jeeps}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="bd-amount" className="field-label">
            Trip total (₹)
          </label>
          <input
            id="bd-amount"
            name="amount"
            type="number"
            min={0}
            max={2000000}
            defaultValue={booking.amount}
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="bd-notes" className="field-label">
          Internal / guest notes
        </label>
        <textarea
          id="bd-notes"
          name="notes"
          rows={3}
          defaultValue={booking.notes || ""}
          className="field resize-y"
        />
      </div>

      <p className="text-[10px] leading-5 text-moss">
        Changing the trip total recalculates the online amount due only while the booking
        is unpaid. Paid bookings keep their payment history.
      </p>

      {state.error && (
        <p className="rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] leading-5 text-clay">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="flex items-center gap-2 rounded-xl bg-sage/20 px-3 py-2.5 text-[11px] text-forest">
          <CheckCircle2 className="h-3.5 w-3.5" /> Booking updated.
        </p>
      )}

      <SubmitButton className="btn btn-primary w-full py-3 text-xs" pendingLabel="Saving changes…">
        Save booking details
      </SubmitButton>
    </form>
  );
}
