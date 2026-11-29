import { z } from "zod";
import type { T } from "@/types/common";
import { NOTES_MAX } from "@/constants/booking";

const NAME_MIN = 2;
const ID_MIN = 5;
// Digits with an optional leading +, spaces and dashes allowed.
const PHONE_PATTERN = /^\+?[\d\s-]{7,20}$/;

export type PilotMode = "with_pilot" | "self_fly";

// What the form needs to know about the aircraft to check the values.
export type BookingLimits = {
  minHours: number;
  maxHours: number;
  seatsWithPilot: number;
  seatsSelfFly: number;
};

export const bookingSchema = (t: T, limits: BookingLimits) =>
  z
    .object({
      date: z.string().min(1, t("Pages.Booking.validation.date")),
      time: z.string().min(1, t("Pages.Booking.validation.time")),
      hours: z.number().int().min(limits.minHours).max(limits.maxHours),
      pilot: z.enum(["with_pilot", "self_fly"]),
      passengers: z.number().int().min(1),
      // Ids of the picked add-ons.
      addOns: z.array(z.number().int()),
      notes: z
        .string()
        .trim()
        .max(
          NOTES_MAX,
          t("Pages.Booking.validation.notes", { max: NOTES_MAX }),
        ),
      fullName: z
        .string()
        .trim()
        .min(NAME_MIN, t("Pages.Booking.validation.fullName")),
      idNumber: z
        .string()
        .trim()
        .min(ID_MIN, t("Pages.Booking.validation.idNumber")),
      phone: z
        .string()
        .trim()
        .regex(PHONE_PATTERN, t("Pages.Booking.validation.phone")),
      waiver: z.boolean().refine(Boolean, t("Pages.Booking.validation.waiver")),
    })
    .superRefine((values, ctx) => {
      const seats =
        values.pilot === "with_pilot"
          ? limits.seatsWithPilot
          : limits.seatsSelfFly;
      if (values.passengers > seats) {
        ctx.addIssue({
          code: "custom",
          path: ["passengers"],
          message: t("Pages.Booking.validation.passengers", { count: seats }),
        });
      }
    });

export type BookingValues = z.infer<ReturnType<typeof bookingSchema>>;
