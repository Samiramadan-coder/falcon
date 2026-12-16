"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type {
  MarkAllReadResponse,
  MarkReadResponse,
} from "@/types/notifications";

// POST /me/notifications/{id}/read: returns the new unread count.
export async function markNotificationRead(
  id: string,
): Promise<ActionResult<number>> {
  return runAction(async () => {
    const { data } = await api.post<MarkReadResponse>(
      `/v1/me/notifications/${encodeURIComponent(id)}/read`,
    );
    return data.unread_count;
  });
}

// POST /me/notifications/read-all.
export async function markAllNotificationsRead(): Promise<ActionResult> {
  return runAction(async () => {
    await api.post<MarkAllReadResponse>("/v1/me/notifications/read-all");
  });
}

// Saves this browser's FCM token (POST /me/devices); the API upserts by token,
// so calling it again is harmless.
export async function registerPushDevice(
  token: string,
  deviceName?: string,
): Promise<ActionResult> {
  return runAction(async () => {
    await api.post("/v1/me/devices", {
      token,
      platform: "web",
      ...(deviceName && { device_name: deviceName.slice(0, 100) }),
    });
  });
}

// DELETE /me/devices/{token}: an unknown token is ignored by the API.
export async function removePushDevice(token: string): Promise<ActionResult> {
  return runAction(async () => {
    await api.delete(`/v1/me/devices/${encodeURIComponent(token)}`);
  });
}
