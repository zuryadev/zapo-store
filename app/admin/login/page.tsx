import "../../admin.css";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const metadata = { title: "Admin sign in — Zapo Store" };

export default function AdminLoginPage() {
  return (
    <div className="admin">
      <AdminLoginForm />
    </div>
  );
}
