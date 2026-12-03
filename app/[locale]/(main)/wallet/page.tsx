import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import WalletPoints from "@/components/wallet/wallet-points";
import { accountPageClassName } from "@/components/reusable/account-list";
import { getWallet } from "@/lib/api/wallet";
import { getMyPoints, getMyPointsEntries } from "@/lib/account";
import { walletTabs, type WalletTab } from "@/constants/wallet";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Wallet");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if a fetch fails.
export default async function WalletPage({
  searchParams,
}: PageProps<"/[locale]/wallet">) {
  const [t, { tab }, wallet, points, entries] = await Promise.all([
    getTranslations("Pages.Wallet"),
    searchParams,
    getWallet(),
    getMyPoints(),
    getMyPointsEntries(),
  ]);
  if (!wallet.ok) throw new Error(wallet.message);

  const initialTab =
    walletTabs.find((value) => value === tab) ?? ("wallet" as WalletTab);

  return (
    <Container className={accountPageClassName}>
      <PageHeading
        title={t("title")}
        description={t("description")}
        descriptionClassName="text-[15px]"
      />

      <div className="mt-8">
        <WalletPoints
          wallet={wallet.data}
          points={points}
          entries={entries}
          initialTab={initialTab}
        />
      </div>
    </Container>
  );
}
