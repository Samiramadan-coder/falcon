"use client";

import { toast } from "sonner";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import type { User } from "@/types/common";
import { Switch } from "@/components/ui/switch";
import SubmitBtn from "@/components/reusable/submit-btn";
import {
  updateNotificationPreferences,
  type NotificationPreferencesUpdate,
} from "@/lib/api/profile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Preferences = User["notification_preferences"];
type Category = keyof Preferences;
type Channel = keyof Preferences[Category];

// Display order of the categories and their channel columns.
const CATEGORIES = [
  "booking",
  "payments",
  "events",
  "offers",
  "courses",
  "weather",
] as const satisfies readonly Category[];

const CHANNELS = ["push", "sms"] as const satisfies readonly Channel[];

// Missing categories or channels count as off.
const normalize = (value: Partial<Preferences> | null | undefined) =>
  Object.fromEntries(
    CATEGORIES.map((category) => [
      category,
      Object.fromEntries(
        CHANNELS.map((channel) => [
          channel,
          Boolean(value?.[category]?.[channel]),
        ]),
      ),
    ]),
  ) as Preferences;

// Only the switches that differ from the saved state, e.g.
// { offers: { sms: false }, events: { push: true } }. The backend merges
// these into the stored preferences.
function changedPreferences(saved: Preferences, current: Preferences) {
  const changes: NotificationPreferencesUpdate = {};
  for (const category of CATEGORIES) {
    for (const channel of CHANNELS) {
      const value = current[category][channel];
      if (value !== saved[category][channel]) {
        changes[category] = { ...changes[category], [channel]: value };
      }
    }
  }
  return changes;
}

export default function NotificationPreferences({
  notificationPreference,
}: {
  notificationPreference: Preferences;
}) {
  const t = useTranslations("Pages.Profile.Notifications");
  const tCommon = useTranslations("Auth.Common");
  const [isPending, startTransition] = useTransition();
  // `saved` is the last state the server accepted, to know when Save applies.
  const [saved, setSaved] = useState(() => normalize(notificationPreference));
  const [preferences, setPreferences] = useState(saved);

  const toggle = (category: Category, channel: Channel, checked: boolean) =>
    setPreferences((current) => ({
      ...current,
      [category]: { ...current[category], [channel]: checked },
    }));

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      try {
        const changes = changedPreferences(saved, preferences);
        if (Object.keys(changes).length === 0) return;

        const result = await updateNotificationPreferences(changes);
        if (!result.ok) {
          toast.error(result.message);
          return;
        }
        toast.success(result.data.message);
        setSaved(preferences);
      } catch {
        toast.error(tCommon("genericError"));
      }
    });
  };

  return (
    <Card className="gap-5 rounded-2xl ring-border [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-4">
        <div className="flex items-center gap-3 text-sm text-primary before:block before:h-px before:w-6 before:bg-current">
          {t("eyebrow")}
        </div>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {t("title")}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div role="table" aria-label={t("title")}>
            {/* Channel column headers */}
            <div
              role="row"
              className="flex items-center gap-4 border-b border-border pb-3 text-sm text-foreground-2"
            >
              <span role="columnheader" className="flex-1">
                <span className="sr-only">{t("title")}</span>
              </span>
              {CHANNELS.map((channel) => (
                <span
                  key={channel}
                  role="columnheader"
                  className="w-16 text-center"
                >
                  {t(channel)}
                </span>
              ))}
            </div>

            {CATEGORIES.map((category) => (
              <div
                key={category}
                role="row"
                className="flex items-center gap-4 border-b border-border py-3.5"
              >
                <span role="rowheader" className="flex-1 text-[15px]">
                  {t(`categories.${category}`)}
                </span>

                {CHANNELS.map((channel) => (
                  <span
                    key={channel}
                    role="cell"
                    className="flex w-16 justify-center"
                  >
                    <Switch
                      size="lg"
                      checked={preferences[category][channel]}
                      onCheckedChange={(checked) =>
                        toggle(category, channel, checked)
                      }
                      disabled={isPending}
                      aria-label={`${t(`categories.${category}`)} – ${t(channel)}`}
                      className="cursor-pointer"
                    />
                  </span>
                ))}
              </div>
            ))}
          </div>

          <SubmitBtn
            label={t("save")}
            loadingLabel={t("saving")}
            loading={isPending}
            disabled={
              Object.keys(changedPreferences(saved, preferences)).length === 0
            }
            className="h-auto w-auto self-start rounded-2xl px-7 py-3.5 text-sm"
          />
        </form>
      </CardContent>
    </Card>
  );
}
