import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import WalletPoints from "@/components/wallet/wallet-points";
import { accountPageClassName } from "@/components/reusable/account-list";
import { getCheckout, getWallet, getWalletEntries } from "@/lib/api/wallet";
import { getMyPoints, getMyPointsEntries } from "@/lib/account";
import { getMyGifts } from "@/lib/my-gifts";
import { walletTabs, type WalletTab } from "@/constants/wallet";
import {
  walletEntryTypes,
  type WalletEntriesFilter,
} from "@/types/wallet";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Wallet");

  return { title: t("title") };
}

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const isDay = (value: string | undefined) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if a fetch fails.
// ?type=&from=&to= filter the wallet ledger; ?checkout= is a card top-up the
// gateway sent the member back from.
export default async function WalletPage({
  searchParams,
}: PageProps<"/[locale]/wallet">) {
  const query = await searchParams;
  const type = one(query.type);
  const filter: WalletEntriesFilter = {
    type: walletEntryTypes.find((value) => value === type),
    from: isDay(one(query.from)),
    to: isDay(one(query.to)),
  };
  const checkoutId = one(query.checkout);

  const [t, wallet, entries, checkout, points, pointsEntries, gifts] =
    await Promise.all([
      getTranslations("Pages.Wallet"),
      getWallet(),
      getWalletEntries(filter),
      checkoutId ? getCheckout(checkoutId) : null,
      getMyPoints(),
      getMyPointsEntries(),
      // The gifts card is extra: the wallet still shows if it fails.
      Promise.all([getMyGifts("sent"), getMyGifts("received")]).then(
        ([sent, received]) => ({ sent, received }),
        () => null,
      ),
    ]);
  if (!wallet.ok) throw new Error(wallet.message);

  const tab = one(query.tab);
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
          wallet={{
            wallet: wallet.data,
            entries: entries.ok ? entries.data : null,
            filter,
            checkout: checkout?.ok ? checkout.data : null,
            gifts,
          }}
          points={points}
          pointsEntries={pointsEntries}
          initialTab={initialTab}
        />
      </div>
    </Container>
  );
}
