import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import SiteChrome from "@/components/SiteChrome";
import { dict } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "San Limit — Lekòl Ayisyen an",
  description:
    "San Limit se yon lekòl konplè sou entènèt, gratis pou elèv, nan Kreyòl Ayisyen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ht" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-white font-sans text-slate-900">
        <Suspense
          fallback={
            <div className="bg-blue-700 px-4 py-2 text-center text-sm font-medium text-white">
              {dict.ht.banner}
            </div>
          }
        >
          <SiteChrome>{children}</SiteChrome>
        </Suspense>
        <footer className="border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-500">
          SAN LIMIT — Lekòl Ayisyen an, pou Ayisyen, nan Kreyòl Ayisyen.
        </footer>
      </body>
    </html>
  );
}
