import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge, Button } from "@/components/ui/primitives";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-indigo-50/70 via-white to-white py-20 dark:border-slate-800/70 dark:from-indigo-950/25 dark:via-slate-950 dark:to-slate-950 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="info" className="mb-6 inline-flex items-center gap-1.5 px-3 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Plateforme CRM SaaS B2B Multi-Entreprises
          </Badge>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Transformez chaque prospect en{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-cyan-400">
              revenu récurrent
            </span>
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Centralisez vos comptes clients, pilotez votre pipeline Kanban, éditez vos devis et
            factures avec calcul automatique de TVA, et isolez chaque société dans son propre espace
            sécurisé.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/connexion">
              <Button size="lg" className="w-full sm:w-auto">
                Tester la démo en 1 clic
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/inscription">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Créer un espace société
              </Button>
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Architecture Multi-Tenant isolée
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-indigo-500" />
              Rôles Admin, Manager &amp; Commercial
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Devis → Facture en 1 clic
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
