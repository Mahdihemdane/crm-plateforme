import { Check } from "lucide-react";
import Link from "next/link";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

export interface PricingTier {
  id: "STARTER" | "PRO" | "ENTREPRISE";
  name: string;
  price: string;
  period: string;
  description: string;
  highlighted?: boolean;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "STARTER",
    name: "Starter",
    price: "29 €",
    period: "/ mois",
    description: "Idéal pour les indépendants et petites équipes qui structurent leur prospection.",
    features: [
      "Jusqu'à 3 utilisateurs inclus",
      "Pipeline Kanban & annuaire B2B",
      "Devis & facturation avec TVA",
      "Tableau de bord analytique",
    ],
  },
  {
    id: "PRO",
    name: "Pro",
    price: "79 €",
    period: "/ mois",
    description: "Conçu pour les PME en croissance avec pilotage manager et multi-équipes.",
    highlighted: true,
    features: [
      "Jusqu'à 15 utilisateurs inclus",
      "Rôles Admin, Manager & Commercial",
      "Conversion devis → facture en 1 clic",
      "Support prioritaire & export comptable",
    ],
  },
  {
    id: "ENTREPRISE",
    name: "Entreprise",
    price: "199 €",
    period: "/ mois",
    description: "Pour les sociétés multi-filiales exigeant isolation dédiée et SLA garanti.",
    features: [
      "Utilisateurs et filiales illimités",
      "Base PostgreSQL dédiée / Prisma",
      "Audit de sécurité & contrôle RBAC avancé",
      "Accompagnement déploiement sur mesure",
    ],
  },
];

export function PricingSection() {
  return (
    <section
      id="tarifs"
      className="border-t border-slate-200/70 bg-slate-50/70 py-20 dark:border-slate-800/70 dark:bg-slate-900/30 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Une tarification claire pour chaque société
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Activez votre espace en moins de 30 secondes et évoluez selon la taille de votre équipe.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <Card
              key={tier.id}
              className={
                tier.highlighted
                  ? "relative border-2 border-indigo-500 shadow-lg dark:border-indigo-400"
                  : ""
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{tier.name}</CardTitle>
                  {tier.highlighted && <Badge tone="info">Populaire</Badge>}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                    {tier.price}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">{tier.period}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tier.description}</p>
              </CardHeader>
              <CardContent className="flex flex-col justify-between gap-6">
                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {tier.features.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/inscription">
                  <Button
                    variant={tier.highlighted ? "primary" : "outline"}
                    className="w-full"
                  >
                    Choisir {tier.name}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
