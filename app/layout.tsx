import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zapo Store — Robotics project kits",
  description: "Project-ready robotics kits, delivered across Kerala.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="no-js" suppressHydrationWarning>
      <body>
        <Script id="motion-class" strategy="beforeInteractive">
          {`document.documentElement.classList.replace('no-js','js')`}
        </Script>
        {children}
      </body>
    </html>
  );
}
