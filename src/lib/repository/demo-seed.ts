import { hashPassword } from "@/lib/auth/password";
import type {
  CompanyDto,
  ContactDto,
  DealDto,
  InvoiceDto,
  MemberDto,
  OrganizationDto,
  QuoteDto,
  TaskDto,
} from "@/lib/repository/types";

export interface DemoUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}

export interface DemoDatabaseState {
  organizations: OrganizationDto[];
  users: DemoUserRecord[];
  memberships: MemberDto[];
  companies: CompanyDto[];
  contacts: ContactDto[];
  deals: DealDto[];
  quotes: QuoteDto[];
  invoices: InvoiceDto[];
  tasks: TaskDto[];
}

export const DEMO_ADMIN_EMAIL = "admin@hexatech.fr";
export const DEMO_ADMIN_PASSWORD = "DemoPassword2026!";

/**
 * Génère un jeu de données de démonstration réaliste en français
 * avec 2 organisations isolées (multi-tenant) pour illustrer le cloisonnement des données.
 */
export function createDemoSeedState(): DemoDatabaseState {
  const now = "2026-12-01T09:00:00.000Z";
  const defaultPasswordHash = hashPassword(DEMO_ADMIN_PASSWORD);

  const organizations: OrganizationDto[] = [
    {
      id: "org_hexatech",
      name: "HexaTech Solutions",
      slug: "hexatech-solutions",
      plan: "PRO",
      createdAt: now,
    },
    {
      id: "org_lumiere",
      name: "Atelier Lumière",
      slug: "atelier-lumiere",
      plan: "STARTER",
      createdAt: now,
    },
  ];

  const users: DemoUserRecord[] = [
    {
      id: "usr_mahdi",
      name: "Mahdi Hemdane",
      email: DEMO_ADMIN_EMAIL,
      passwordHash: defaultPasswordHash,
    },
    {
      id: "usr_claire",
      name: "Claire Moreau",
      email: "claire.moreau@hexatech.fr",
      passwordHash: defaultPasswordHash,
    },
    {
      id: "usr_lucas",
      name: "Lucas Bernard",
      email: "lucas.bernard@hexatech.fr",
      passwordHash: defaultPasswordHash,
    },
  ];

  const memberships: MemberDto[] = [
    {
      id: "mem_1",
      userId: "usr_mahdi",
      organizationId: "org_hexatech",
      name: "Mahdi Hemdane",
      email: DEMO_ADMIN_EMAIL,
      role: "ADMIN",
      createdAt: now,
    },
    {
      id: "mem_2",
      userId: "usr_claire",
      organizationId: "org_hexatech",
      name: "Claire Moreau",
      email: "claire.moreau@hexatech.fr",
      role: "MANAGER",
      createdAt: now,
    },
    {
      id: "mem_3",
      userId: "usr_lucas",
      organizationId: "org_hexatech",
      name: "Lucas Bernard",
      email: "lucas.bernard@hexatech.fr",
      role: "COMMERCIAL",
      createdAt: now,
    },
    {
      id: "mem_4",
      userId: "usr_mahdi",
      organizationId: "org_lumiere",
      name: "Mahdi Hemdane",
      email: DEMO_ADMIN_EMAIL,
      role: "ADMIN",
      createdAt: now,
    },
  ];

  const companies: CompanyDto[] = [
    {
      id: "cmp_veloce",
      organizationId: "org_hexatech",
      name: "Véloce Logistique SAS",
      industry: "Transport & Logistique",
      website: "https://veloce-logistique.fr",
      phone: "01 42 68 55 10",
      city: "Lyon",
      siret: "84215975300018",
      createdAt: now,
    },
    {
      id: "cmp_medinov",
      organizationId: "org_hexatech",
      name: "MédiNov Santé",
      industry: "Santé & Biotech",
      website: "https://medinov-sante.fr",
      phone: "01 53 90 12 44",
      city: "Paris",
      siret: "79123456800024",
      createdAt: now,
    },
    {
      id: "cmp_horizon",
      organizationId: "org_hexatech",
      name: "Horizon Énergie",
      industry: "Énergies renouvelables",
      website: "https://horizon-energie.fr",
      phone: "04 91 22 33 44",
      city: "Marseille",
      siret: "51298765400031",
      createdAt: now,
    },
    {
      id: "cmp_krono",
      organizationId: "org_hexatech",
      name: "Krono Retail Group",
      industry: "Commerce B2B",
      website: "https://krono-retail.fr",
      phone: "02 40 11 22 33",
      city: "Nantes",
      siret: "44321098700012",
      createdAt: now,
    },
    {
      id: "cmp_studio_nord",
      organizationId: "org_lumiere",
      name: "Studio Nord Architecture",
      industry: "Architecture",
      website: "https://studionord.fr",
      phone: "03 20 44 55 66",
      city: "Lille",
      siret: "39876543200019",
      createdAt: now,
    },
  ];

  const contacts: ContactDto[] = [
    {
      id: "cnt_1",
      organizationId: "org_hexatech",
      companyId: "cmp_veloce",
      companyName: "Véloce Logistique SAS",
      firstName: "Sophie",
      lastName: "Laurent",
      email: "s.laurent@veloce-logistique.fr",
      phone: "06 12 45 78 90",
      jobTitle: "Directrice des Opérations",
      createdAt: now,
    },
    {
      id: "cnt_2",
      organizationId: "org_hexatech",
      companyId: "cmp_medinov",
      companyName: "MédiNov Santé",
      firstName: "Thomas",
      lastName: "Girard",
      email: "t.girard@medinov-sante.fr",
      phone: "06 24 58 91 02",
      jobTitle: "Directeur SI",
      createdAt: now,
    },
    {
      id: "cnt_3",
      organizationId: "org_hexatech",
      companyId: "cmp_horizon",
      companyName: "Horizon Énergie",
      firstName: "Inès",
      lastName: "Benali",
      email: "ines.benali@horizon-energie.fr",
      phone: "06 33 77 88 99",
      jobTitle: "Responsable Achats",
      createdAt: now,
    },
    {
      id: "cnt_4",
      organizationId: "org_hexatech",
      companyId: "cmp_krono",
      companyName: "Krono Retail Group",
      firstName: "Marc",
      lastName: "Dupuis",
      email: "m.dupuis@krono-retail.fr",
      phone: "06 45 12 34 56",
      jobTitle: "Directeur Commercial",
      createdAt: now,
    },
    {
      id: "cnt_5",
      organizationId: "org_lumiere",
      companyId: "cmp_studio_nord",
      companyName: "Studio Nord Architecture",
      firstName: "Élodie",
      lastName: "Mercier",
      email: "e.mercier@studionord.fr",
      phone: "06 78 90 12 34",
      jobTitle: "Associée",
      createdAt: now,
    },
  ];

  const deals: DealDto[] = [
    {
      id: "deal_1",
      organizationId: "org_hexatech",
      companyId: "cmp_veloce",
      companyName: "Véloce Logistique SAS",
      contactId: "cnt_1",
      contactName: "Sophie Laurent",
      ownerId: "usr_mahdi",
      title: "Déploiement CRM flotte & suivi clients",
      amount: 18500,
      stage: "NEGOCIATION",
      probability: 75,
      expectedClose: "2026-12-20",
      createdAt: now,
    },
    {
      id: "deal_2",
      organizationId: "org_hexatech",
      companyId: "cmp_medinov",
      companyName: "MédiNov Santé",
      contactId: "cnt_2",
      contactName: "Thomas Girard",
      ownerId: "usr_claire",
      title: "Portail partenaires B2B + facturation",
      amount: 32000,
      stage: "PROPOSITION",
      probability: 60,
      expectedClose: "2027-01-15",
      createdAt: now,
    },
    {
      id: "deal_3",
      organizationId: "org_hexatech",
      companyId: "cmp_horizon",
      companyName: "Horizon Énergie",
      contactId: "cnt_3",
      contactName: "Inès Benali",
      ownerId: "usr_lucas",
      title: "Automatisation pipeline commercial",
      amount: 12400,
      stage: "QUALIFIE",
      probability: 40,
      expectedClose: "2027-01-30",
      createdAt: now,
    },
    {
      id: "deal_4",
      organizationId: "org_hexatech",
      companyId: "cmp_krono",
      companyName: "Krono Retail Group",
      contactId: "cnt_4",
      contactName: "Marc Dupuis",
      ownerId: "usr_mahdi",
      title: "Licence Entreprise 45 utilisateurs",
      amount: 24000,
      stage: "GAGNE",
      probability: 100,
      expectedClose: "2026-11-28",
      createdAt: now,
    },
    {
      id: "deal_5",
      organizationId: "org_hexatech",
      companyId: "cmp_veloce",
      companyName: "Véloce Logistique SAS",
      contactId: "cnt_1",
      contactName: "Sophie Laurent",
      ownerId: "usr_lucas",
      title: "Module reporting multi-agences",
      amount: 7800,
      stage: "NOUVEAU",
      probability: 20,
      expectedClose: "2027-02-10",
      createdAt: now,
    },
    {
      id: "deal_6",
      organizationId: "org_lumiere",
      companyId: "cmp_studio_nord",
      companyName: "Studio Nord Architecture",
      contactId: "cnt_5",
      contactName: "Élodie Mercier",
      ownerId: "usr_mahdi",
      title: "Pack CRM Atelier & Devis chantiers",
      amount: 5400,
      stage: "PROPOSITION",
      probability: 65,
      expectedClose: "2026-12-18",
      createdAt: now,
    },
  ];

  const quotes: QuoteDto[] = [
    {
      id: "quo_1",
      organizationId: "org_hexatech",
      companyId: "cmp_veloce",
      companyName: "Véloce Logistique SAS",
      contactId: "cnt_1",
      dealId: "deal_1",
      number: "DEV-2026-001",
      status: "ENVOYE",
      issueDate: "2026-11-25",
      validUntil: "2026-12-25",
      totalHt: 18500,
      totalVat: 3700,
      totalTtc: 22200,
      notes: "Déploiement incluant reprise d'historique et formation équipe.",
      items: [
        {
          id: "qi_1",
          description: "Licence annuelle CRM Pro (25 postes)",
          quantity: 1,
          unitPrice: 14000,
          vatRate: 20,
          totalHt: 14000,
        },
        {
          id: "qi_2",
          description: "Intégration ERP & formation commerciale (3 jours)",
          quantity: 3,
          unitPrice: 1500,
          vatRate: 20,
          totalHt: 4500,
        },
      ],
    },
    {
      id: "quo_2",
      organizationId: "org_hexatech",
      companyId: "cmp_krono",
      companyName: "Krono Retail Group",
      contactId: "cnt_4",
      dealId: "deal_4",
      number: "DEV-2026-002",
      status: "PAYE",
      issueDate: "2026-11-10",
      validUntil: "2026-12-10",
      totalHt: 24000,
      totalVat: 4800,
      totalTtc: 28800,
      notes: "Contrat validé et converti en facture.",
      items: [
        {
          id: "qi_3",
          description: "Pack Entreprise 45 utilisateurs — Année 1",
          quantity: 1,
          unitPrice: 24000,
          vatRate: 20,
          totalHt: 24000,
        },
      ],
    },
  ];

  const invoices: InvoiceDto[] = [
    {
      id: "inv_1",
      organizationId: "org_hexatech",
      companyId: "cmp_krono",
      companyName: "Krono Retail Group",
      contactId: "cnt_4",
      quoteId: "quo_2",
      number: "FAC-2026-001",
      status: "PAYE",
      issueDate: "2026-11-18",
      dueDate: "2026-12-18",
      paidAt: "2026-11-28",
      totalHt: 24000,
      totalVat: 4800,
      totalTtc: 28800,
    },
    {
      id: "inv_2",
      organizationId: "org_hexatech",
      companyId: "cmp_medinov",
      companyName: "MédiNov Santé",
      contactId: "cnt_2",
      number: "FAC-2026-002",
      status: "ENVOYE",
      issueDate: "2026-11-26",
      dueDate: "2026-12-26",
      totalHt: 6500,
      totalVat: 1300,
      totalTtc: 7800,
    },
  ];

  const tasks: TaskDto[] = [
    {
      id: "tsk_1",
      organizationId: "org_hexatech",
      title: "Relancer Sophie Laurent sur la signature du devis",
      description: "Confirmer le planning de formation de janvier.",
      type: "APPEL",
      status: "A_FAIRE",
      dueDate: "2026-12-04",
      assigneeId: "usr_mahdi",
      companyId: "cmp_veloce",
      companyName: "Véloce Logistique SAS",
      contactId: "cnt_1",
      dealId: "deal_1",
      createdAt: now,
    },
    {
      id: "tsk_2",
      organizationId: "org_hexatech",
      title: "Atelier cadrage technique MédiNov",
      description: "Revue des champs personnalisés et export comptable.",
      type: "REUNION",
      status: "EN_COURS",
      dueDate: "2026-12-05",
      assigneeId: "usr_claire",
      companyId: "cmp_medinov",
      companyName: "MédiNov Santé",
      contactId: "cnt_2",
      dealId: "deal_2",
      createdAt: now,
    },
    {
      id: "tsk_3",
      organizationId: "org_hexatech",
      title: "Envoyer plaquette tarifaire Horizon Énergie",
      type: "EMAIL",
      status: "TERMINE",
      dueDate: "2026-12-01",
      assigneeId: "usr_lucas",
      companyId: "cmp_horizon",
      companyName: "Horizon Énergie",
      contactId: "cnt_3",
      dealId: "deal_3",
      createdAt: now,
    },
    {
      id: "tsk_4",
      organizationId: "org_lumiere",
      title: "Préparer maquette devis Studio Nord",
      type: "RELANCE",
      status: "A_FAIRE",
      dueDate: "2026-12-06",
      assigneeId: "usr_mahdi",
      companyId: "cmp_studio_nord",
      companyName: "Studio Nord Architecture",
      contactId: "cnt_5",
      dealId: "deal_6",
      createdAt: now,
    },
  ];

  return {
    organizations,
    users,
    memberships,
    companies,
    contacts,
    deals,
    quotes,
    invoices,
    tasks,
  };
}
