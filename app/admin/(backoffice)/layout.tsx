import "../../admin.css";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/AdminNav";
import { BrandLogo } from "@/components/BrandLogo";
import { Icon } from "@/components/Icons";
import { localDateString } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const today = localDateString();

  return (
    <div className="admin">
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-logo">
            <span className="admin-logo-mark"><BrandLogo size={48} /></span>
            <span>
              Zapo Store
              <small>Back office</small>
            </span>
          </div>
          <AdminNav />
          <div className="admin-sidebar-foot">
            <form action="/api/admin/logout" method="post">
              <button className="admin-btn" type="submit" style={{ width: "100%" }}>
                <Icon name="logout" size={15} /> Log out
              </button>
            </form>
          </div>
        </aside>
        <div className="admin-main">
          <header className="admin-topbar">
            <h1>Operations</h1>
            <div className="admin-topbar-meta">
              <span>{new Date(`${today}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
              <span>·</span>
              <span>Signed in as <strong>{admin.id}</strong></span>
            </div>
          </header>
          <main className="admin-content">{children}</main>
        </div>
      </div>
    </div>
  );
}
