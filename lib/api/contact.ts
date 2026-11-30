"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type { ContactSubject } from "@/constants/contact";
import type { ContactValues } from "@/lib/validations/contact";

type MessageResponse = {
  message?: string;
};

// The form's subject keys mapped to the values the API expects.
const apiSubjects: Record<ContactSubject, string> = {
  general: "general",
  flight: "book_flight",
  course: "book_course",
  events: "events",
  other: "other",
};

// Send Contact Message (public, so no auth cookie)
export async function sendContactMessage(
  values: ContactValues,
): Promise<ActionResult<MessageResponse>> {
  return runAction(() =>
    api.post<MessageResponse>(
      "/v1/contact",
      {
        name: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: apiSubjects[values.subject as ContactSubject] ?? "other",
        message: values.message.trim(),
      },
      { auth: false, skipAuthRedirect: true },
    ),
  );
}
