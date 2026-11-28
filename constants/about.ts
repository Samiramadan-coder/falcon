import fleetLsa from "@/public/images/fleet-lsa.png";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import academyHero from "@/public/images/academy-hero.png";
import whyFalcon from "@/public/images/why-falcon.png";
import team1 from "@/public/images/team-1.png";
import team2 from "@/public/images/team-2.png";
import team3 from "@/public/images/team-3.png";
import team4 from "@/public/images/team-4.png";

// Each key maps to `Pages.About.facts.items.<key>`; values are the same in
// every locale.
export const aboutFacts = [
  { key: "airfield", value: "OMEF" },
  { key: "runway", value: "15/33" },
  { key: "categories", value: "3" },
  { key: "experience", value: "10+" },
] as const;

// Each key maps to `Pages.About.offers.items.<key>`. Hidden while its
// feature is switched off in the dashboard.
export const aboutOffers = [
  { key: "fleet", href: "/fleet", image: fleetLsa, feature: "hourlyFlights" },
  {
    key: "trialFlights",
    href: "/trial-flights",
    image: desertSunset,
    feature: "trialFlights",
  },
  { key: "academy", href: "/academy", image: academyHero, feature: "academy" },
  {
    key: "membership",
    href: "/membership",
    image: whyFalcon,
    feature: "membership",
  },
] as const;

// Each key maps to `Pages.About.team.members.<key>`.
export const aboutTeam = [
  { key: "rashid", photo: team1, years: 18 },
  { key: "maryam", photo: team2, years: 9 },
  { key: "omar", photo: team3, years: 6 },
  { key: "fatima", photo: team4, years: 5 },
] as const;

// Each key maps to `Pages.About.values.items.<key>`.
export const aboutValues = [
  "safety",
  "groups",
  "standards",
  "passion",
] as const;
