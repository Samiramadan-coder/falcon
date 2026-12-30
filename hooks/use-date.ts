import { useFormatter } from "next-intl";
import { formatDate } from "@/lib/time";

// YYYY-MM-DD as that day; full timestamps on the club's clock.
export function useDate() {
  const format = useFormatter();
  return (date: string) => formatDate(format, date);
}
