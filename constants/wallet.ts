// The /wallet tabs, picked with ?tab=.
export const walletTabs = ["wallet", "points"] as const;
export type WalletTab = (typeof walletTabs)[number];
