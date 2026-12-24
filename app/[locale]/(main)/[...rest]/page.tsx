import { notFound } from "next/navigation";

// Any path no route matches: without this Next.js shows its bare English
// 404. notFound() here renders (main)/not-found.tsx inside the site's layout,
// in the visitor's language.
export default function UnknownPage() {
  notFound();
}
