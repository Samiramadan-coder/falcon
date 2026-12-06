"use client";

import { useSyncExternalStore } from "react";
import type {
  BookingValues,
  TravellerValues,
} from "@/lib/validations/booking";
import type { SlotHold } from "@/types/bookings";
import { releaseSlotHold } from "@/lib/api/slot-holds";

// What the booking steps hand on: the form values from step 1, and the slot
// hold taken when leaving the review step. Kept in sessionStorage per
// booking flow (keyed by its base path, e.g. /booking/{slug} or
// /trial-flights/{slug}/book), so it survives a refresh but not a new tab.
export type BookingDraft = {
  values: BookingValues;
  hold?: SlotHold;
  // Set when POST /v1/bookings refused a passenger (passenger_too_young…):
  // step 1 opens with these values and shows each error on its passenger.
  passengerErrors?: PassengerError[];
  savedAt: string;
};

export type PassengerError = {
  // Into values.travellers, the lead at 0.
  index: number;
  field: keyof TravellerValues;
  message: string;
};

const CHANGE_EVENT = "efa-booking-draft";
const storageKey = (key: string) => `efa-booking-draft:${key}`;

function readRaw(key: string): string | null {
  try {
    return window.sessionStorage.getItem(storageKey(key));
  } catch {
    return null;
  }
}

function readDraft(key: string): BookingDraft | null {
  const raw = readRaw(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as BookingDraft;
  } catch {
    return null;
  }
}

function writeDraft(key: string, draft: Omit<BookingDraft, "savedAt">) {
  try {
    window.sessionStorage.setItem(
      storageKey(key),
      JSON.stringify({ ...draft, savedAt: new Date().toISOString() }),
    );
  } catch {
    // Private mode or storage off: the review step will ask to start again.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// Gives a hold back in the background. If that fails, the hold still runs
// out on its own at expires_at.
function releaseHold(hold: SlotHold) {
  void releaseSlotHold(hold.id).catch(() => {});
}

// Saves the draft, releasing the hold it had when this one replaces or drops
// it (new details from step 1, or a new hold from the review step).
export function saveBookingDraft(
  key: string,
  draft: Omit<BookingDraft, "savedAt">,
) {
  const previous = readDraft(key)?.hold;
  if (previous && previous.id !== draft.hold?.id) releaseHold(previous);
  writeDraft(key, draft);
}

// Adds the slot hold to the saved draft, keeping its values.
export function saveBookingHold(key: string, hold: SlotHold) {
  const draft = readDraft(key);
  // No (or an unreadable) draft: the payment step will ask to start again.
  if (draft) saveBookingDraft(key, { values: draft.values, hold });
}

// Leaving the booking: gives the held slot back but keeps the values, so
// coming back starts from them, with no hold.
export function releaseBookingHold(key: string) {
  const draft = readDraft(key);
  if (draft?.hold) saveBookingDraft(key, { values: draft.values });
}

// The server no longer has this hold (expired, released or used): forgets it
// without trying to release it.
export function forgetBookingHold(key: string, holdId: number) {
  const draft = readDraft(key);
  if (draft?.hold?.id === holdId) writeDraft(key, { values: draft.values });
}

// Forgets the draft once it is booked, so its spent hold can't be reused.
export function clearBookingDraft(key: string) {
  try {
    window.sessionStorage.removeItem(storageKey(key));
  } catch {
    // Nothing to clear.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const subscribe = (notify: () => void) => {
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener("storage", notify);
  };
};

// The saved draft for this booking flow: undefined while rendering on the
// server, null when there is none (or it can't be read).
export function useBookingDraft(key: string): BookingDraft | null | undefined {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => undefined,
  );
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as BookingDraft;
  } catch {
    return null;
  }
}
