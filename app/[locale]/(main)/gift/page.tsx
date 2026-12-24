import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { dashboardMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";
import { getTrialRoutes } from "@/lib/trial-routes";
import { getFleet } from "@/lib/fleet";
import type { GiftAircraftOption, GiftRouteOption } from "@/types/gift";
import Container from "@/components/reusable/container";
import GiftBuilder from "@/components/gift/gift-builder";
import FeatureGate from "@/components/reusable/feature-gate";
import { getBusinessSettings } from "@/lib/business-settings";
import BusinessSettingsProvider from "@/components/reusable/business-settings-provider";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("gift", { title: t("Header.giftAFlight") });
}

// The routes an experience voucher can be for. If they fail to load, the page
// still sells value vouchers and the experience option says none are on sale.
async function loadGiftRoutes(): Promise<GiftRouteOption[]> {
  try {
    const routes = await getTrialRoutes();

    return routes
      .toSorted((a, b) => a.sort_order - b.sort_order)
      .map((route) => ({
        id: route.id,
        slug: route.slug,
        name: route.name,
        durationMinutes: route.duration_minutes,
        seatPrice: route.seat_price,
        seats: route.seats,
        cover:
          route.images.toSorted((a, b) => a.sort_order - b.sort_order)[0]
            ?.url ??
          null,
      }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("[gift] Could not load the trial routes", error);
    return [];
  }
}

// The aircraft an hourly voucher can be for: those flown with a Falcons
// pilot. If they fail to load, the hourly option says none are on sale.
async function loadGiftAircraft(): Promise<GiftAircraftOption[]> {
  try {
    const fleet = await getFleet();

    return fleet
      .filter((aircraft) => aircraft.pilot_allowed && !aircraft.archived)
      .toSorted((a, b) => a.sort_order - b.sort_order)
      .map((aircraft) => ({
        id: aircraft.id,
        slug: aircraft.slug,
        name: aircraft.name,
        hourlyPrice: aircraft.hourly_price,
        pilotFeePerHour: aircraft.pilot_fee_per_hour,
        minHours: aircraft.min_hours,
        maxHours: aircraft.max_hours,
        cover:
          aircraft.images.toSorted((a, b) => a.sort_order - b.sort_order)[0]
            ?.url ?? null,
      }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("[gift] Could not load the aircraft", error);
    return [];
  }
}

// Gated here, not in a layout, so /gift/redeem keeps its own flag.
export default async function GiftPage() {
  const [settings, routes, aircraft, user] = await Promise.all([
    getBusinessSettings(),
    loadGiftRoutes(),
    loadGiftAircraft(),
    getCurrentUser(),
  ]);

  return (
    <FeatureGate href="/gift">
      <Container className="max-w-332 mt-21.25 px-5 py-10 md:px-14 md:py-15">
        <BusinessSettingsProvider value={settings}>
          <GiftBuilder
            routes={routes}
            aircraft={aircraft}
            signedIn={!!user}
            senderName={user?.name ?? ""}
          />
        </BusinessSettingsProvider>
      </Container>
    </FeatureGate>
  );
}
