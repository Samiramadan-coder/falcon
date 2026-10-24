import Header from "@/components/main/header";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      {/* Offsets the fixed header's height (h-19). */}
      <main>{children}</main>
    </>
  );
}
