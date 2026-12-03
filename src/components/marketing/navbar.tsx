"use client";

import { Building2, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/primitives";

export function MarketingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Building2 className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">
            Nexus<span className="text-indigo-500">CRM</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
          <a href="#fonctionnalites" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Fonctionnalités
          </a>
          <a href="#tarifs" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Tarifs
          </a>
          <Link href="/connexion" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Connexion
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link href="/connexion">
            <Button variant="outline" size="sm">
              Démo interactive
            </Button>
          </Link>
          <Link href="/inscription">
            <Button size="sm">Démarrer gratuitement</Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Ouvrir le menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <a
              href="#fonctionnalites"
              onClick={() => setMobileOpen(false)}
              className="py-1 text-slate-700 dark:text-slate-200"
            >
              Fonctionnalités
            </a>
            <a
              href="#tarifs"
              onClick={() => setMobileOpen(false)}
              className="py-1 text-slate-700 dark:text-slate-200"
            >
              Tarifs
            </a>
            <Link href="/connexion" className="py-1 text-slate-700 dark:text-slate-200">
              Connexion / Démo
            </Link>
            <Link href="/inscription">
              <Button className="w-full">Créer mon espace entreprise</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
