import {
  BarChart3,
  Building2,
  CheckSquare,
  FileText,
  Kanban,
  Lock,
} from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/primitives";

const FEATURES = [
  {
    icon: Kanban,
    title: "Pipeline Kanban visuel",
    description:
      "Suivez chaque opportunité de la qualification jusqu'à la signature avec pondération du chiffre d'affaires.",
  },
  {
    icon: FileText,
    title: "Devis & Factures conformes",
    description:
      "Calcul serveur HT, TVA multi-taux et TTC au centime près, puis conversion directe du devis en facture.",
  },
  {
    icon: Building2,
    title: "Annuaire Sociétés & Contacts B2B",
    description:
      "Centralisez SIRET, interlocuteurs clés, historique commercial et coordonnées en un seul endroit.",
  },
  {
    icon: BarChart3,
    title: "Tableau de bord décisionnel",
    description:
      "Visualisez en temps réel votre pipeline actif, taux de conversion, devis en attente et encaissements.",
  },
  {
    icon: CheckSquare,
    title: "Tâches & Relances commerciales",
    description:
      "Planifiez appels, e-mails, réunions et relances liés aux comptes clients pour ne rater aucune échéance.",
  },
  {
    icon: Lock,
    title: "Multi-tenant & Contrôle d'accès RBAC",
    description:
      "Chaque société dispose de son espace cloisonné avec gestion des rôles Admin, Manager et Commercial.",
  },
];

export function FeaturesSection() {
  return (
    <section id="fonctionnalites" className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Tout ce qu&apos;une équipe commerciale B2B exige
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Conçu pour être déployé et commercialisé clé en main auprès de PME, agences et ETI.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
