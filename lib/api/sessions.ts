import "server-only";

import { cache } from "react";
import { api, redirectToSignIn } from "./client";
import { ApiError } from "./errors";
import { getAuthToken } from "./auth-token";
import type { User } from "@/types/common";

// null = مش مسجل دخول (مفيش token أو الـ token مش صالح)
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!(await getAuthToken())) return null;

  try {
    const res = await api.get<{ data: { user: User } }>("/v1/me", {
      skipAuthRedirect: true, // في الصفحات العامة رجّع null بدل ما تحوّله على sign-in
    });

    return res.data.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

// للصفحات المحمية: proxy.ts بيتأكد إن الـ cookie موجود بس، فلو الـ token
// نفسه اترفض بنحوّله على sign-in ونرجعه لنفس الصفحة بعدها.
export async function requireCurrentUser(): Promise<User> {
  return (await getCurrentUser()) ?? redirectToSignIn();
}
