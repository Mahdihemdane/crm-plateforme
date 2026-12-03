import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} NexusCRM — Plateforme CRM B2B SaaS.</p>
        <div className="flex items-center gap-6">
          <Link href="/connexion" className="hover:text-slate-900 dark:hover:text-white">
            Accès démo
          </Link>
          <Link href="/inscription" className="hover:text-slate-900 dark:hover:text-white">
            Créer un compte
          </Link>
        </div>
      </div>
    </footer>
  );
}
