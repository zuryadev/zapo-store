"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { BrandLogo } from "./BrandLogo";
import { safeReturnPath } from "@/lib/return-path";

const links = [
  { href: "/", label: "Home", icon: "home" as const },
  { href: "/products", label: "Products", icon: "box" as const },
  { href: "/about", label: "About", icon: "info" as const },
  { href: "/contact", label: "Contact", icon: "mail" as const },
];

export function TopNav({ userName }: { userName?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const signedIn = Boolean(userName);
  const signInHref = `/login?next=${encodeURIComponent(safeReturnPath(pathname))}`;
  const scrollNav =
    pathname.startsWith("/products") || pathname === "/about" || pathname === "/contact";
  const navVisible = visible || open;

  useEffect(() => {
    let lastY = window.scrollY;
    setVisible(scrollNav && lastY <= 24);

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      if (scrollNav && currentY <= 24) {
        setVisible(true);
        lastY = currentY;
        return;
      }
      if (Math.abs(delta) < 4) return;
      setVisible(delta < 0);
      lastY = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollNav]);

  return (
    <header className="nav" data-visible={navVisible} aria-hidden={!navVisible}>
      <div className="nav-inner">
        <Link href="/" className="brand" aria-label="Zapo Store home">
          <span className="brand-mark"><BrandLogo size={48} /></span>
          <span>Zapo Store</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link"
              data-active={pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href))}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          {signedIn ? (
            <>
              <Link href="/profile" className="icon-button" aria-label="Your profile" title="Your profile">
                <Icon name="user" />
              </Link>
              <form action="/api/auth/logout" method="post">
                <button className="icon-button" type="submit" aria-label="Log out" title="Log out">
                  <Icon name="logout" />
                </button>
              </form>
            </>
          ) : (
            <Link href={signInHref} className="btn btn-ghost nav-signin">
              Sign in <Icon name="arrow" size={15} />
            </Link>
          )}
          <button
            type="button"
            className="icon-button menu-button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <nav className="mobile-menu" hidden={!open} aria-label="Mobile navigation">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            data-active={pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href))}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        {signedIn ? (
          <>
            <Link href="/profile" onClick={() => setOpen(false)}>
              Profile{userName ? ` · ${userName}` : ""}
            </Link>
            <form action="/api/auth/logout" method="post">
              <button type="submit">Log out</button>
            </form>
          </>
        ) : (
          <Link href={signInHref} onClick={() => setOpen(false)}>
            Sign in to check out
          </Link>
        )}
      </nav>
    </header>
  );
}
