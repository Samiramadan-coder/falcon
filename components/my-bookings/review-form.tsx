"use client";

import { useMemo, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn, getErrorMessage } from "@/lib/utils";
import { reviewBooking } from "@/lib/api/bookings";
import {
  REVIEW_COMMENT_MAX,
  reviewSchema,
  type ReviewValues,
} from "@/lib/validations/review";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

const ratings = [1, 2, 3, 4, 5] as const;

// Rates a completed flight. On success the page reloads and shows the review
// in place of the form; so does a 409 (already reviewed, e.g. from the app).
export default function ReviewForm({ reference }: { reference: string }) {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => reviewSchema(t), [t]);
  // The star under the pointer, previewed before it is picked.
  const [hovered, setHovered] = useState(0);

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReviewValues>({
    resolver: zodResolver(schema),
    defaultValues: { rating: 0, comment: "" },
  });

  const onSubmit = async (values: ReviewValues) => {
    try {
      const result = await reviewBooking(reference, values);

      if (result.ok) {
        toast.success(t("Pages.MyBookings.review.thanks"));
        router.refresh();
        return;
      }

      const fields = (["rating", "comment"] as const).filter(
        (field) => result.fieldErrors?.[field],
      );
      fields.forEach((field, index) =>
        setError(
          field,
          { message: result.fieldErrors?.[field] },
          { shouldFocus: index === 0 },
        ),
      );
      if (fields.length === 0) {
        setError("root", { message: result.message });
        // Already reviewed or not completed: show the booking as it is now.
        router.refresh();
      }
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Pages.MyBookings.review.error")),
      });
    }
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <p className="text-foreground-2">{t("Pages.MyBookings.review.prompt")}</p>

      <Controller
        control={control}
        name="rating"
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-2">
            <div
              role="radiogroup"
              aria-label={t("Pages.MyBookings.review.ratingLabel")}
              aria-invalid={!!fieldState.error}
              className="flex gap-1.5"
              onMouseLeave={() => setHovered(0)}
            >
              {ratings.map((value) => {
                const lit = value <= (hovered || field.value);
                return (
                  <button
                    key={value}
                    ref={value === 1 ? field.ref : undefined}
                    type="button"
                    role="radio"
                    aria-checked={field.value === value}
                    aria-label={t("Pages.MyBookings.review.stars", {
                      count: value,
                    })}
                    // Only the picked star (or the first) is tabbable; the
                    // arrows move between them.
                    tabIndex={
                      field.value === value || (!field.value && value === 1)
                        ? 0
                        : -1
                    }
                    onMouseEnter={() => setHovered(value)}
                    onClick={() => field.onChange(value)}
                    onKeyDown={(event) => {
                      const step =
                        event.key === "ArrowRight" || event.key === "ArrowUp"
                          ? 1
                          : event.key === "ArrowLeft" ||
                              event.key === "ArrowDown"
                            ? -1
                            : 0;
                      if (!step) return;
                      event.preventDefault();
                      // In RTL the stars run right to left.
                      const rtl =
                        getComputedStyle(event.currentTarget).direction ===
                        "rtl";
                      const horizontal =
                        event.key.startsWith("ArrowL") ||
                        event.key.startsWith("ArrowR");
                      const delta = rtl && horizontal ? -step : step;
                      const next = Math.min(
                        5,
                        Math.max(1, (field.value || 0) + delta),
                      );
                      field.onChange(next);
                      const group = event.currentTarget.parentElement;
                      (
                        group?.children[next - 1] as HTMLElement | undefined
                      )?.focus();
                    }}
                    className="cursor-pointer rounded-md p-0.5 text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <Star
                      aria-hidden="true"
                      className={cn(
                        "size-8 transition-colors",
                        lit ? "fill-current" : "text-foreground-2/40",
                      )}
                    />
                  </button>
                );
              })}
            </div>
            <FieldError errors={[fieldState.error]} />
          </div>
        )}
      />

      <LabeledField
        id="review-comment"
        label={t("Pages.MyBookings.review.comment")}
        error={errors.comment}
      >
        <textarea
          id="review-comment"
          rows={4}
          maxLength={REVIEW_COMMENT_MAX}
          placeholder={t("Pages.MyBookings.review.commentPlaceholder")}
          aria-invalid={!!errors.comment}
          className={cn(controlClassName, "h-auto resize-y py-3")}
          {...register("comment")}
        />
      </LabeledField>

      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <SubmitBtn
        loading={isSubmitting}
        className="h-12 rounded-xl"
        label={t("Pages.MyBookings.review.submit")}
        loadingLabel={t("Pages.MyBookings.review.submitting")}
      />
    </form>
  );
}
