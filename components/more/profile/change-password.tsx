"use client";

import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validations/auth";

import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { toast } from "sonner";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { getErrorMessage } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import { changePassword } from "@/lib/api/profile";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";

const PASSWORD_FIELDS = [
  "current_password",
  "password",
  "password_confirmation",
] as const;

type PasswordField = (typeof PASSWORD_FIELDS)[number];

const EMPTY_VALUES: ChangePasswordValues = {
  current_password: "",
  password: "",
  password_confirmation: "",
};

export default function ChangePassword() {
  const t = useTranslations();
  const schema = useMemo(() => changePasswordSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  const onSubmit = async (values: ChangePasswordValues) => {
    try {
      const result = await changePassword(values);

      if (!result.ok) {
        const fieldErrors = Object.entries(result.fieldErrors ?? {}).filter(
          (entry): entry is [PasswordField, string] =>
            PASSWORD_FIELDS.includes(entry[0] as PasswordField),
        );

        fieldErrors.forEach(([field, message], index) =>
          setError(field, { message }, { shouldFocus: index === 0 }),
        );
        if (fieldErrors.length === 0) {
          setError("root", { message: result.message });
        }
        return;
      }

      toast.success(result.data.message);
      reset(EMPTY_VALUES);
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  const field = (name: PasswordField, label: string, autoComplete: string) => (
    <LabeledField id={name} label={label} error={errors[name]}>
      <Input
        id={name}
        type="password"
        dir="ltr"
        autoComplete={autoComplete}
        placeholder={t("Pages.Profile.Password.placeholder")}
        aria-invalid={!!errors[name]}
        aria-required
        className={controlClassName}
        {...register(name)}
      />
    </LabeledField>
  );

  return (
    <Card className="gap-5 rounded-2xl ring-border [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-4">
        <div className="flex items-center gap-3 text-sm text-primary before:block before:h-px before:w-6 before:bg-current">
          {t("Pages.Profile.Password.eyebrow")}
        </div>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {t("Pages.Profile.Password.title")}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form
          noValidate
          className="flex flex-col gap-4.5"
          onSubmit={handleSubmit(onSubmit)}
        >
          {field(
            "current_password",
            t("Pages.Profile.Password.current"),
            "current-password",
          )}

          <div className="grid gap-4.5 sm:grid-cols-2">
            {field("password", t("Pages.Profile.Password.new"), "new-password")}

            {field(
              "password_confirmation",
              t("Pages.Profile.Password.confirm"),
              "new-password",
            )}
          </div>

          <CardDescription className="text-muted-foreground">
            {t("Pages.Profile.Password.hint")}
          </CardDescription>

          <FieldError errors={[errors.root]} />

          <SubmitBtn
            label={t("Pages.Profile.Password.save")}
            loadingLabel={t("Pages.Profile.Password.saving")}
            loading={isSubmitting}
            className="h-auto w-auto self-start rounded-2xl px-7 py-3.5 text-sm"
          />
        </form>
      </CardContent>
    </Card>
  );
}
