"use server";

import { refresh } from "next/cache";
import { api, toFormData } from "./client";
import { runAction, type ActionResult } from "./errors";
import {
  AVATAR_MAX_BYTES,
  AVATAR_MIME_TYPES,
} from "@/lib/validations/avatar";

type AvatarResponse = {
  message: string;
};

// Upload Avatar
export async function uploadAvatar(
  formData: FormData,
): Promise<ActionResult<AvatarResponse>> {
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

    const response = await api.post<AvatarResponse>(
      "/v1/me/avatar",
      toFormData({ photo }),
    );
    // Re-render the page so the new avatar_url shows.
    refresh();
    return response;
  });
}

// Remove Avatar
export async function deleteAvatar(): Promise<ActionResult<AvatarResponse>> {
  return runAction(async () => {
    const response = await api.delete<AvatarResponse>("/v1/me/avatar");
    refresh();
    return response;
  });
}
