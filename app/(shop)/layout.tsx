import Link from "next/link";
import "../store.css";
import { TopNav } from "@/components/TopNav";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="site">
      <ScrollReveal />
      <TopNav userName={user?.name} />
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <div className="page">
          <span>Zapo Store · Alappuzha, Kerala</span>
          <span>
            <Link href="mailto:zapolabs@gmail.com">zapolabs@gmail.com</Link> · Ships within Kerala only
          </span>
        </div>
      </footer>
    </div>
  );
}
