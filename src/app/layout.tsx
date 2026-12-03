import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexusCRM — Plateforme CRM B2B SaaS Multi-Entreprises",
  description:
    "Pilotez vos prospects, votre pipeline commercial, vos devis, vos factures et vos équipes dans un CRM B2B conçu pour les sociétés ambitieuses.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
