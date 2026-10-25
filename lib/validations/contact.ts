import { z } from "zod";
import type { T } from "@/types/common";
import { contactSubjects, type ContactSubject } from "@/constants/contact";

// Visitors may contact us from abroad, so the phone only needs enough digits
// to be a real number rather than matching the UAE format.
const PHONE_MIN_DIGITS = 7;

export const contactSchema = (t: T) =>
  z.object({
    fullName: z
      .string()
      .trim()
      .min(1, t("Pages.Contact.form.validation.fullName")),
    email: z
      .string()
      .trim()
      .pipe(z.email(t("Pages.Contact.form.validation.email"))),
    phone: z
      .string()
      .trim()
      .refine(
        (value) => value.replace(/\D/g, "").length >= PHONE_MIN_DIGITS,
        t("Pages.Contact.form.validation.phone"),
      ),
    // Kept as a string so the form can start on the empty placeholder option.
    subject: z
      .string()
      .refine(
        (value) => contactSubjects.includes(value as ContactSubject),
        t("Pages.Contact.form.validation.subject"),
      ),
    message: z
      .string()
      .trim()
      .min(1, t("Pages.Contact.form.validation.message")),
  });

export type ContactValues = z.infer<ReturnType<typeof contactSchema>>;
