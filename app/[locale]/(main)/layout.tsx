import Header from "@/components/main/header";
import Footer from "@/components/main/footer";
import { getCurrentUser } from "@/lib/api/sessions";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  console.log(user);
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
