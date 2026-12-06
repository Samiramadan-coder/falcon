import { z } from "zod";
import type { T } from "@/types/common";
import { NOTES_MAX } from "@/constants/booking";
import { ageOn } from "@/lib/passenger-age";

const NAME_MIN = 2;
const ID_MIN = 5;
// Digits with an optional leading +, spaces and dashes allowed.
const PHONE_PATTERN = /^\+?[\d\s-]{7,20}$/;
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
// Sanity bounds for a passenger's weight, in kg.
export const WEIGHT_MIN_KG = 10;
export const WEIGHT_MAX_KG = 250;

export type PilotMode = "with_pilot" | "self_fly";

// What the form needs to know about the aircraft to check the values.
export type BookingLimits = {
  minHours: number;
  maxHours: number;
  seatsWithPilot: number;
  seatsSelfFly: number;
};

// One person aboard, as POST /v1/bookings takes them. The weight is
// optional (the API accepts null) and kept as the input's text.
const passengerSchema = (t: T) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(NAME_MIN, t("Pages.Booking.validation.fullName")),
    idNumber: z
      .string()
      .trim()
      .min(ID_MIN, t("Pages.Booking.validation.idNumber")),
    dateOfBirth: z
      .string()
      .regex(DATE_PATTERN, t("Pages.Booking.validation.dateOfBirth"))
      .refine(
        (value) => new Date(value) < new Date(),
        t("Pages.Booking.validation.dateOfBirth"),
      ),
    weightKg: z
      .string()
      .trim()
      .refine(
        (value) => {
          if (value === "") return true;
          const weight = Number(value);
          return weight >= WEIGHT_MIN_KG && weight <= WEIGHT_MAX_KG;
        },
        t("Pages.Booking.validation.weight", {
          min: WEIGHT_MIN_KG,
          max: WEIGHT_MAX_KG,
        }),
      ),
  });

export const bookingSchema = (
  t: T,
  limits: BookingLimits,
  // The youngest a passenger may be on the flight date; 0 for no limit.
  minAge: number,
) =>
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
      // One per passenger, the lead (the signed-in user) first.
      travellers: z.array(passengerSchema(t)).min(1),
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

      // Each passenger's age on the flight date, once both dates are set.
      if (minAge > 0 && DATE_PATTERN.test(values.date)) {
        values.travellers.forEach((traveller, index) => {
          if (
            DATE_PATTERN.test(traveller.dateOfBirth) &&
            ageOn(traveller.dateOfBirth, values.date) < minAge
          ) {
            ctx.addIssue({
              code: "custom",
              path: ["travellers", index, "dateOfBirth"],
              message: t("Pages.Booking.validation.minAge", {
                age: minAge,
              }),
            });
          }
        });
      }
    });

export type BookingValues = z.infer<ReturnType<typeof bookingSchema>>;
export type TravellerValues = BookingValues["travellers"][number];

export const emptyTraveller = (): TravellerValues => ({
  name: "",
  idNumber: "",
  dateOfBirth: "",
  weightKg: "",
});
