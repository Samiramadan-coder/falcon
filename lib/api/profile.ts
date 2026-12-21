"use server";

import { refresh } from "next/cache";
import { api, toFormData } from "./client";
import { runAction, type ActionResult } from "./errors";
import {
  AVATAR_MAX_BYTES,
  AVATAR_MIME_TYPES,
} from "@/lib/validations/avatar";
import type {
  ChangePasswordValues,
  ProfileDetailsValues,
  EmergencyContactValues,
} from "@/lib/validations/auth";
import type {
  NotificationCategory,
  NotificationChannel,
} from "@/types/common";
import { hasLocale } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";

type MessageResponse = {
  message: string;
};

// Upload Avatar
export async function uploadAvatar(
  formData: FormData,
): Promise<ActionResult<MessageResponse>> {
  return runAction(async () => {
    const photo = formData.get("photo");

    // The client checks this too; this guards direct calls to the action.
    if (
      !(photo instanceof File) ||
      !AVATAR_MIME_TYPES.includes(photo.type) ||
      photo.size > AVATAR_MAX_BYTES
    ) {
      throw new Error("Invalid photo");
    }

    const response = await api.post<MessageResponse>(
      "/v1/me/avatar",
      toFormData({ photo }),
    );
    // Re-render the page so the new avatar_url shows.
    refresh();
    return response;
  });
}

// Remove Avatar
export async function deleteAvatar(): Promise<ActionResult<MessageResponse>> {
  return runAction(async () => {
    const response = await api.delete<MessageResponse>("/v1/me/avatar");
    refresh();
    return response;
  });
}

// Change Password
export async function changePassword(
  values: ChangePasswordValues,
): Promise<ActionResult<MessageResponse>> {
  return runAction(() =>
    api.put<MessageResponse>("/v1/me/password", values),
  );
}

// Update Profile Details
export async function updateProfile(
  values: ProfileDetailsValues,
): Promise<ActionResult<MessageResponse>> {
  return runAction(async () => {
    const response = await api.patch<MessageResponse>("/v1/me", values);
    // The summary card and other sections read the user from the server.
    refresh();
    return response;
  });
}

// Update Emergency Contact (same endpoint as the profile details)
export async function updateEmergencyContact(
  values: EmergencyContactValues,
): Promise<ActionResult<MessageResponse>> {
  return runAction(async () => {
    const response = await api.patch<MessageResponse>("/v1/me", {
      emergency_contact: values,
    });
    refresh();
    return response;
  });
}

// Update Language (same endpoint as the profile details). No refresh: the
// caller navigates to the new locale, which re-renders the page anyway.
export async function updateLanguage(
  language: Locale,
): Promise<ActionResult<MessageResponse>> {
  return runAction(() => {
    // Guards direct calls to the action with an unsupported value.
    if (!hasLocale(routing.locales, language)) {
      throw new Error("Invalid language");
    }
    return api.patch<MessageResponse>("/v1/me", { language });
  });
}

// Only the changed channels; the backend merges them into the saved ones.
export type NotificationPreferencesUpdate = Partial<
  Record<NotificationCategory, Partial<Record<NotificationChannel, boolean>>>
>;

// Update Notification Preferences (same endpoint as the profile details)
export async function updateNotificationPreferences(
  values: NotificationPreferencesUpdate,
): Promise<ActionResult<MessageResponse>> {
  return runAction(async () => {
    const response = await api.patch<MessageResponse>("/v1/me", {
      notification_preferences: values,
    });
    refresh();
    return response;
  });
}
