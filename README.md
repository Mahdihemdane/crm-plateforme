# NexusCRM — Plateforme CRM SaaS B2B Multi-Entreprises

Plateforme CRM B2B commercialisable auprès des sociétés, développée selon les standards d'ingénierie **Mahdi Builder** (Next.js 15 App Router, TypeScript strict, Zod, Tailwind CSS, mode sombre, Prisma PostgreSQL et suite de tests Vitest).

## Fonctionnalités principales

- **Vitrine commerciale SaaS (`/`)** : présentation produit, fonctionnalités et grille tarifaire (*Starter*, *Pro*, *Entreprise*).
- **Multi-tenant & RBAC (`/connexion`, `/inscription`, `/app/parametres`)** : isolation stricte des données par `organizationId`, changement d'organisation actif, rôles `ADMIN`, `MANAGER`, `COMMERCIAL`.
- **Tableau de bord analytique (`/app`)** : KPIs en temps réel (pipeline actif, CA encaissé, taux de conversion, devis en attente, tâches ouvertes).
- **Pipeline Kanban (`/app/pipeline`)** : suivi des opportunités sur 6 étapes (*Nouveau*, *Qualifié*, *Proposition*, *Négociation*, *Gagné*, *Perdu*).
- **Contacts & Sociétés (`/app/contacts`)** : annuaire B2B complet avec SIRET, secteur et interlocuteurs liés.
- **Devis & Facturation (`/app/facturation`)** : calcul serveur HT/TVA/TTC au centime près, statuts et conversion devis → facture en 1 clic.
- **Tâches & Activités (`/app/taches`)** : suivi des appels, e-mails, réunions et relances.

## Démarrage rapide (mode démo local sans PostgreSQL)

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000) puis cliquez sur **Tester la démo en 1 clic** (identifiants démo : `admin@hexatech.fr` / `DemoPassword2026!`).

## Passer en mode PostgreSQL (Production)

1. Renseignez `CRM_STORAGE_MODE="prisma"` et `DATABASE_URL` dans `.env`.
2. Générez le client et appliquez le schéma :

```bash
pnpm db:generate
pnpm db:push
pnpm db:seed
```

## Vérification qualité

| Commande | Description |
| :--- | :--- |
| `pnpm typecheck` | Vérification TypeScript strict (`tsc --noEmit`) |
| `pnpm lint` | Analyse ESLint Next.js |
| `pnpm test` | Suite complète Vitest (unitaires, intégration, composants) |
| `pnpm build` | Build de production Next.js |
