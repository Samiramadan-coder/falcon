"use client";

import { toast } from "sonner";
import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { deleteAvatar, uploadAvatar } from "@/lib/api/profile";
import {
  AVATAR_MAX_BYTES,
  AVATAR_MIME_TYPES,
} from "@/lib/validations/avatar";

type PendingAction = "upload" | "delete";

export default function ProfilePhoto({
  avatarUrl,
  name,
}: {
  avatarUrl: string | null;
  name: string;
}) {
  const t = useTranslations("Pages.Profile.Photo");
  const tCommon = useTranslations("Auth.Common");
  const inputRef = useRef<HTMLInputElement>(null);
  const [action, setAction] = useState<PendingAction | null>(null);
  const [isPending, startTransition] = useTransition();

  const run = (
    next: PendingAction,
    request: () => ReturnType<typeof deleteAvatar>,
  ) => {
    setAction(next);
    startTransition(async () => {
      try {
        const result = await request();
        if (result.ok) toast.success(result.data.message);
        else toast.error(result.message);
      } catch {
        toast.error(tCommon("genericError"));
      }
    });
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so picking the same file again still fires a change.
    event.target.value = "";
    if (!file) return;

    if (!AVATAR_MIME_TYPES.includes(file.type)) {
      toast.error(t("invalidType"));
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error(t("tooLarge"));
      return;
    }

    const formData = new FormData();
    formData.append("photo", file);
    run("upload", () => uploadAvatar(formData));
  };

  const uploading = isPending && action === "upload";
  const deleting = isPending && action === "delete";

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

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {avatarUrl && (
            <Avatar className="size-14 rounded-2xl border border-primary/30">
              <AvatarImage
                src={avatarUrl}
                alt={name}
                className="rounded-2xl object-cover"
              />
              <AvatarFallback className="rounded-2xl bg-primary/10 font-big-shoulders text-xl font-extrabold text-primary">
                {(name || "F")[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
          )}

          <input
            ref={inputRef}
            type="file"
            accept={AVATAR_MIME_TYPES.join(",")}
            className="hidden"
            onChange={onFileChange}
          />

          <Button
            type="button"
            disabled={isPending}
            aria-busy={uploading || undefined}
            onClick={() => inputRef.current?.click()}
            className="h-auto cursor-pointer rounded-2xl px-5 py-3 font-semibold ring-1 ring-primary/40 ring-offset-2 ring-offset-card"
          >
            {uploading && <Spinner data-icon="inline-start" />}
            {uploading ? t("uploading") : avatarUrl ? t("change") : t("upload")}
          </Button>

          {avatarUrl && (
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              aria-busy={deleting || undefined}
              onClick={() => run("delete", deleteAvatar)}
              className="h-auto cursor-pointer rounded-2xl px-5 py-3 font-semibold"
            >
              {deleting && <Spinner data-icon="inline-start" />}
              {deleting ? t("removing") : t("remove")}
            </Button>
          )}
        </div>

        <CardDescription className="text-muted-foreground">{t("hint")}</CardDescription>
      </CardContent>
    </Card>
  );
}
