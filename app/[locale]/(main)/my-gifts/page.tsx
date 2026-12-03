import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import MyGifts from "@/components/gift/my-gifts";
import { getMyBookingCredits, getMyGifts } from "@/lib/my-gifts";
import { myGiftsTabs, type MyGiftsTab } from "@/constants/gift";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.MyGifts");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if a fetch fails.
export default async function MyGiftsPage({
  searchParams,
}: PageProps<"/[locale]/my-gifts">) {
  const [t, { tab }, sent, received, credits] = await Promise.all([
    getTranslations("Pages.MyGifts"),
    searchParams,
    getMyGifts("sent"),
    getMyGifts("received"),
    getMyBookingCredits(),
  ]);
  const initialTab =
    myGiftsTabs.find((value) => value === tab) ?? ("sent" as MyGiftsTab);

  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <PageHeading
        title={t("title")}
        subtitle={t("subtitle")}
        subtitleClassName="text-sm flex items-center gap-3 before:block before:h-px before:w-8 before:bg-current"
      />

      <div className="mt-7">
        <MyGifts
          sent={sent}
          received={received}
          credits={credits}
          initialTab={initialTab}
        />
      </div>
    </Container>
  );
}
