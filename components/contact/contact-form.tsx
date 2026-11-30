"use client";

import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

import { cn, getErrorMessage } from "@/lib/utils";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSubjects } from "@/constants/contact";
import { sendContactMessage } from "@/lib/api/contact";
import ContactFormSuccess from "./contact-form-success";
import SubmitBtn from "@/components/reusable/submit-btn";
import PanelCard from "@/components/reusable/panel-card";
import { contactSchema, type ContactValues } from "@/lib/validations/contact";

const defaultValues: ContactValues = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

// The API's field names mapped to the form's, for its 422 errors.
const API_FIELDS: Record<string, keyof ContactValues> = {
  name: "fullName",
  email: "email",
  phone: "phone",
  subject: "subject",
  message: "message",
};

export default function ContactForm() {
  const t = useTranslations();
  const schema = useMemo(() => contactSchema(t), [t]);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const onSubmit = async (values: ContactValues) => {
    try {
      const result = await sendContactMessage(values);

      if (result.ok) {
        reset();
        setSent(true);
        return;
      }

      const fieldErrors = Object.entries(result.fieldErrors ?? {}).flatMap(
        ([field, message]) => {
          const name = API_FIELDS[field];
          return name ? [[name, message] as const] : [];
        },
      );

      fieldErrors.forEach(([field, message], index) =>
        setError(field, { message }, { shouldFocus: index === 0 }),
      );

      if (fieldErrors.length === 0) {
        setError("root", {
          message: result.message || t("Pages.Contact.form.error"),
        });
      }
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Pages.Contact.form.error")),
      });
    }
  };

  if (sent) return <ContactFormSuccess onReset={() => setSent(false)} />;

  return (
    <PanelCard>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div>
          <h2 className="text-[26px] font-bold">
            {t("Pages.Contact.form.title")}
          </h2>
          <p className="mt-1 text-[15px] text-foreground-2">
            {t("Pages.Contact.form.note")}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <LabeledField
            id="fullName"
            label={t("Pages.Contact.form.fields.fullName")}
            error={errors.fullName}
          >
            <Input
              id="fullName"
              autoComplete="name"
              maxLength={120}
              aria-invalid={!!errors.fullName}
              className={controlClassName}
              {...register("fullName")}
            />
          </LabeledField>

          <LabeledField
            id="email"
            label={t("Pages.Contact.form.fields.email")}
            error={errors.email}
          >
            <Input
              id="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              inputMode="email"
              aria-invalid={!!errors.email}
              className={cn(controlClassName, "text-start")}
              {...register("email")}
            />
          </LabeledField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <LabeledField
            id="phone"
            label={t("Pages.Contact.form.fields.phone")}
            error={errors.phone}
          >
            <Input
              id="phone"
              type="tel"
              dir="ltr"
              autoComplete="tel"
              inputMode="tel"
              maxLength={40}
              aria-invalid={!!errors.phone}
              className={cn(controlClassName, "text-start")}
              {...register("phone")}
            />
          </LabeledField>

          <LabeledField
            id="subject"
            label={t("Pages.Contact.form.fields.subject")}
            error={errors.subject}
          >
            <div className="relative">
              <select
                id="subject"
                aria-invalid={!!errors.subject}
                className={cn(controlClassName, "appearance-none pe-11")}
                {...register("subject")}
              >
                <option value="" disabled>
                  {t("Pages.Contact.form.fields.subjectPlaceholder")}
                </option>
                {contactSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {t(`Pages.Contact.form.subjects.${subject}`)}
                  </option>
                ))}
              </select>

              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 inset-e-3.5 my-auto size-5 text-foreground-2/70"
              />
            </div>
          </LabeledField>
        </div>

        <LabeledField
          id="message"
          label={t("Pages.Contact.form.fields.message")}
          error={errors.message}
        >
          <textarea
            id="message"
            rows={5}
            maxLength={4000}
            aria-invalid={!!errors.message}
            className={cn(
              controlClassName,
              "h-auto min-h-33 resize-y py-3.5 leading-relaxed",
            )}
            {...register("message")}
          />
        </LabeledField>

        <FieldError
          className="text-[15px] leading-relaxed"
          errors={[errors.root]}
        />

        <SubmitBtn
          loading={isSubmitting}
          label={t("Pages.Contact.form.submit")}
          loadingLabel={t("Pages.Contact.form.submitting")}
          className="h-13 w-auto self-start px-8 text-[17px] hover:bg-primary/90"
        />
      </form>
    </PanelCard>
  );
}
