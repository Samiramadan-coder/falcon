"use client";

import { useSyncExternalStore } from "react";
import type { BookingValues } from "@/lib/validations/booking";
import type { SlotHold } from "@/types/bookings";

// What the booking steps hand on: the form values from step 1, and the slot
// hold taken when leaving the review step. Kept in sessionStorage per
// aircraft, so it survives a refresh but not a new tab.
export type BookingDraft = {
  values: BookingValues;
  hold?: SlotHold;
  savedAt: string;
};

const CHANGE_EVENT = "efa-booking-draft";
const storageKey = (slug: string) => `efa-booking-draft:${slug}`;

function readRaw(slug: string): string | null {
  try {
    return window.sessionStorage.getItem(storageKey(slug));
  } catch {
    return null;
  }
}

export function saveBookingDraft(
  slug: string,
  draft: Omit<BookingDraft, "savedAt">,
) {
  try {
    window.sessionStorage.setItem(
      storageKey(slug),
      JSON.stringify({ ...draft, savedAt: new Date().toISOString() }),
    );
  } catch {
    // Private mode or storage off: the review step will ask to start again.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// Adds the slot hold to the saved draft, keeping its values.
export function saveBookingHold(slug: string, hold: SlotHold) {
  const raw = readRaw(slug);
  if (!raw) return;
  try {
    const draft = JSON.parse(raw) as BookingDraft;
    saveBookingDraft(slug, { values: draft.values, hold });
  } catch {
    // Unreadable draft: the payment step will ask to start again.
  }
}

// Forgets the draft once it is booked, so its spent hold can't be reused.
export function clearBookingDraft(slug: string) {
  try {
    window.sessionStorage.removeItem(storageKey(slug));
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

// The saved draft for this aircraft: undefined while rendering on the
// server, null when there is none (or it can't be read).
export function useBookingDraft(slug: string): BookingDraft | null | undefined {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(slug),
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
