import "../store.css";
import { LoginForm } from "@/components/LoginForm";
import { safeReturnPath } from "@/lib/return-path";

export const metadata = { title: "Sign in — Zapo Store" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const returnTo = safeReturnPath(Array.isArray(next) ? next[0] : next);

  return (
    <div className="site">
      <LoginForm next={returnTo} />
    </div>
  );
}
