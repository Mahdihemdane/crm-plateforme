import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { calculateBillingTotals } from "@/lib/billing-calc";
import { getEnv } from "@/lib/env";
import { createDemoSeedState, type DemoDatabaseState } from "@/lib/repository/demo-seed";
import type {
  AuthenticatedUserRecord,
  CompanyDto,
  ContactDto,
  CrmRepository,
  DashboardMetricsDto,
  DealDto,
  InvoiceDto,
  MemberDto,
  MembershipSummaryDto,
  OrganizationDto,
  QuoteDto,
  TaskDto,
  UserDto,
} from "@/lib/repository/types";
import type { BillingStatus, CreateQuoteInput } from "@/lib/schemas/billing";
import type { CreateCompanyInput, UpdateCompanyInput } from "@/lib/schemas/company";
import type { CreateContactInput, UpdateContactInput } from "@/lib/schemas/contact";
import { DEAL_STAGES, type CreateDealInput, type UpdateDealInput } from "@/lib/schemas/deal";
import type {
  InviteMemberInput,
  Role,
  UpdateOrganizationInput,
} from "@/lib/schemas/organization";
import type { CreateTaskInput, UpdateTaskInput } from "@/lib/schemas/task";
import { slugify } from "@/lib/utils";
import { hashPassword } from "@/lib/auth/password";

function makeId(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}

/**
 * Adaptateur de persistance locale (mémoire + fichier JSON optionnel)
 * permettant d'utiliser la plateforme CRM sans base PostgreSQL externe.
 */
export class DemoCrmRepository implements CrmRepository {
  private state: DemoDatabaseState;
  private readonly filePath: string | null;

  constructor(filePath?: string) {
    const resolved = filePath ?? getEnv().CRM_DEMO_DATA_PATH;
    this.filePath = resolved === ":memory:" ? null : path.resolve(process.cwd(), resolved);
    this.state = this.loadInitialState();
  }

  private loadInitialState(): DemoDatabaseState {
    if (this.filePath && existsSync(this.filePath)) {
      try {
        const raw = readFileSync(this.filePath, "utf8");
        return JSON.parse(raw) as DemoDatabaseState;
      } catch {
        // Repli sur les données initiales si le fichier est corrompu
      }
    }
    const seed = createDemoSeedState();
    this.persist(seed);
    return seed;
  }

  private persist(nextState: DemoDatabaseState = this.state): void {
    if (!this.filePath) {
      return;
    }
    try {
      const dir = path.dirname(this.filePath);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
      writeFileSync(this.filePath, JSON.stringify(nextState, null, 2), "utf8");
    } catch {
      // Sur environnement serverless en lecture seule (ex: Netlify), la persistance reste en mémoire.
    }
  }

  private buildMemberships(userId: string): MembershipSummaryDto[] {
    return this.state.memberships
      .filter((m) => m.userId === userId)
      .map((m) => {
        const org = this.state.organizations.find((o) => o.id === m.organizationId);
        return {
          organizationId: m.organizationId,
          organizationName: org?.name ?? "Organisation",
          plan: org?.plan ?? "STARTER",
          role: m.role,
        };
      });
  }

  async findUserByEmail(email: string): Promise<AuthenticatedUserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const user = this.state.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) {
      return null;
    }
    return {
      ...user,
      memberships: this.buildMemberships(user.id),
    };
  }

  async findUserById(userId: string): Promise<AuthenticatedUserRecord | null> {
    const user = this.state.users.find((u) => u.id === userId);
    if (!user) {
      return null;
    }
    return {
      ...user,
      memberships: this.buildMemberships(user.id),
    };
  }

  async registerUserWithOrganization(input: {
    name: string;
    email: string;
    passwordHash: string;
    organizationName: string;
  }): Promise<{ user: UserDto; organization: OrganizationDto; role: Role }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (this.state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error("Un compte existe déjà avec cette adresse e-mail.");
    }

    const now = new Date().toISOString();
    const userId = makeId("usr");
    const orgId = makeId("org");
    const baseSlug = slugify(input.organizationName) || "organisation";
    const slug = `${baseSlug}-${randomUUID().slice(0, 4)}`;

    const userRecord = {
      id: userId,
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: input.passwordHash,
    };
    const organization: OrganizationDto = {
      id: orgId,
      name: input.organizationName.trim(),
      slug,
      plan: "STARTER",
      createdAt: now,
    };
    const membership: MemberDto = {
      id: makeId("mem"),
      userId,
      organizationId: orgId,
      name: userRecord.name,
      email: userRecord.email,
      role: "ADMIN",
      createdAt: now,
    };

    this.state.users.push(userRecord);
    this.state.organizations.push(organization);
    this.state.memberships.push(membership);
    this.persist();

    return {
      user: { id: userRecord.id, name: userRecord.name, email: userRecord.email },
      organization,
      role: "ADMIN",
    };
  }

  async listUserMemberships(userId: string): Promise<MembershipSummaryDto[]> {
    return this.buildMemberships(userId);
  }

  async getOrganization(organizationId: string): Promise<OrganizationDto | null> {
    return this.state.organizations.find((o) => o.id === organizationId) ?? null;
  }

  async updateOrganization(
    organizationId: string,
    input: UpdateOrganizationInput,
  ): Promise<OrganizationDto> {
    const org = this.state.organizations.find((o) => o.id === organizationId);
    if (!org) {
      throw new Error("Organisation introuvable.");
    }
    if (input.name) {
      org.name = input.name;
    }
    if (input.plan) {
      org.plan = input.plan;
    }
    this.persist();
    return { ...org };
  }

  async listMembers(organizationId: string): Promise<MemberDto[]> {
    return this.state.memberships
      .filter((m) => m.organizationId === organizationId)
      .map((m) => ({ ...m }));
  }

  async inviteMember(organizationId: string, input: InviteMemberInput): Promise<MemberDto> {
    const normalizedEmail = input.email.trim().toLowerCase();
    let user = this.state.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      user = {
        id: makeId("usr"),
        name: input.name.trim(),
        email: normalizedEmail,
        passwordHash: hashPassword("Bienvenue2026!"),
      };
      this.state.users.push(user);
    }

    const existing = this.state.memberships.find(
      (m) => m.organizationId === organizationId && m.userId === user.id,
    );
    if (existing) {
      throw new Error("Ce collaborateur fait déjà partie de l'organisation.");
    }

    const member: MemberDto = {
      id: makeId("mem"),
      userId: user.id,
      organizationId,
      name: user.name,
      email: user.email,
      role: input.role,
      createdAt: new Date().toISOString(),
    };
    this.state.memberships.push(member);
    this.persist();
    return { ...member };
  }

  async updateMemberRole(organizationId: string, userId: string, role: Role): Promise<MemberDto> {
    const member = this.state.memberships.find(
      (m) => m.organizationId === organizationId && m.userId === userId,
    );
    if (!member) {
      throw new Error("Membre introuvable dans cette organisation.");
    }
    member.role = role;
    this.persist();
    return { ...member };
  }

  async getDashboardMetrics(organizationId: string): Promise<DashboardMetricsDto> {
    const deals = this.state.deals.filter((d) => d.organizationId === organizationId);
    const quotes = this.state.quotes.filter((q) => q.organizationId === organizationId);
    const invoices = this.state.invoices.filter((i) => i.organizationId === organizationId);
    const tasks = this.state.tasks.filter((t) => t.organizationId === organizationId);

    const activeDeals = deals.filter((d) => d.stage !== "GAGNE" && d.stage !== "PERDU");
    const wonDeals = deals.filter((d) => d.stage === "GAGNE");
    const closedDeals = deals.filter((d) => d.stage === "GAGNE" || d.stage === "PERDU");

    const pipelineAmount = activeDeals.reduce((sum, d) => sum + d.amount, 0);
    const wonAmount = wonDeals.reduce((sum, d) => sum + d.amount, 0);
    const conversionRate =
      closedDeals.length > 0 ? Math.round((wonDeals.length / closedDeals.length) * 100) : 0;

    const pendingQuotes = quotes.filter((q) => q.status === "BROUILLON" || q.status === "ENVOYE");
    const pendingQuotesAmount = pendingQuotes.reduce((sum, q) => sum + q.totalTtc, 0);

    const paidInvoicesAmount = invoices
      .filter((i) => i.status === "PAYE")
      .reduce((sum, i) => sum + i.totalTtc, 0);

    const openTasksCount = tasks.filter((t) => t.status !== "TERMINE").length;

    const stageBreakdown = DEAL_STAGES.map((stage) => {
      const stageDeals = deals.filter((d) => d.stage === stage);
      return {
        stage,
        count: stageDeals.length,
        amount: stageDeals.reduce((sum, d) => sum + d.amount, 0),
      };
    });

    const recentTasks = [...tasks]
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);

    return {
      pipelineAmount,
      wonAmount,
      conversionRate,
      pendingQuotesCount: pendingQuotes.length,
      pendingQuotesAmount,
      paidInvoicesAmount,
      openTasksCount,
      stageBreakdown,
      recentTasks,
    };
  }

  async listCompanies(organizationId: string): Promise<CompanyDto[]> {
    return this.state.companies
      .filter((c) => c.organizationId === organizationId)
      .map((c) => ({ ...c }));
  }

  async getCompany(organizationId: string, companyId: string): Promise<CompanyDto | null> {
    const company = this.state.companies.find(
      (c) => c.id === companyId && c.organizationId === organizationId,
    );
    return company ? { ...company } : null;
  }

  async createCompany(organizationId: string, input: CreateCompanyInput): Promise<CompanyDto> {
    const company: CompanyDto = {
      id: makeId("cmp"),
      organizationId,
      name: input.name,
      industry: input.industry,
      website: input.website,
      phone: input.phone,
      city: input.city,
      siret: input.siret,
      createdAt: new Date().toISOString(),
    };
    this.state.companies.unshift(company);
    this.persist();
    return { ...company };
  }

  async updateCompany(
    organizationId: string,
    companyId: string,
    input: UpdateCompanyInput,
  ): Promise<CompanyDto | null> {
    const company = this.state.companies.find(
      (c) => c.id === companyId && c.organizationId === organizationId,
    );
    if (!company) {
      return null;
    }
    Object.assign(company, input);
    this.persist();
    return { ...company };
  }

  async deleteCompany(organizationId: string, companyId: string): Promise<boolean> {
    const index = this.state.companies.findIndex(
      (c) => c.id === companyId && c.organizationId === organizationId,
    );
    if (index === -1) {
      return false;
    }
    this.state.companies.splice(index, 1);
    this.persist();
    return true;
  }

  async listContacts(organizationId: string): Promise<ContactDto[]> {
    return this.state.contacts
      .filter((c) => c.organizationId === organizationId)
      .map((c) => ({ ...c }));
  }

  async createContact(organizationId: string, input: CreateContactInput): Promise<ContactDto> {
    const company = input.companyId
      ? this.state.companies.find(
          (c) => c.id === input.companyId && c.organizationId === organizationId,
        )
      : undefined;

    const contact: ContactDto = {
      id: makeId("cnt"),
      organizationId,
      companyId: company?.id,
      companyName: company?.name,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      jobTitle: input.jobTitle,
      createdAt: new Date().toISOString(),
    };
    this.state.contacts.unshift(contact);
    this.persist();
    return { ...contact };
  }

  async updateContact(
    organizationId: string,
    contactId: string,
    input: UpdateContactInput,
  ): Promise<ContactDto | null> {
    const contact = this.state.contacts.find(
      (c) => c.id === contactId && c.organizationId === organizationId,
    );
    if (!contact) {
      return null;
    }
    Object.assign(contact, input);
    if (input.companyId !== undefined) {
      const company = this.state.companies.find(
        (c) => c.id === input.companyId && c.organizationId === organizationId,
      );
      contact.companyId = company?.id;
      contact.companyName = company?.name;
    }
    this.persist();
    return { ...contact };
  }

  async deleteContact(organizationId: string, contactId: string): Promise<boolean> {
    const index = this.state.contacts.findIndex(
      (c) => c.id === contactId && c.organizationId === organizationId,
    );
    if (index === -1) {
      return false;
    }
    this.state.contacts.splice(index, 1);
    this.persist();
    return true;
  }

  async listDeals(organizationId: string): Promise<DealDto[]> {
    return this.state.deals
      .filter((d) => d.organizationId === organizationId)
      .map((d) => ({ ...d }));
  }

  async createDeal(
    organizationId: string,
    ownerId: string,
    input: CreateDealInput,
  ): Promise<DealDto> {
    const company = input.companyId
      ? this.state.companies.find(
          (c) => c.id === input.companyId && c.organizationId === organizationId,
        )
      : undefined;
    const contact = input.contactId
      ? this.state.contacts.find(
          (c) => c.id === input.contactId && c.organizationId === organizationId,
        )
      : undefined;

    const deal: DealDto = {
      id: makeId("deal"),
      organizationId,
      companyId: company?.id,
      companyName: company?.name,
      contactId: contact?.id,
      contactName: contact ? `${contact.firstName} ${contact.lastName}` : undefined,
      ownerId,
      title: input.title,
      amount: input.amount,
      stage: input.stage,
      probability: input.probability,
      expectedClose: input.expectedClose,
      createdAt: new Date().toISOString(),
    };
    this.state.deals.unshift(deal);
    this.persist();
    return { ...deal };
  }

  async updateDeal(
    organizationId: string,
    dealId: string,
    input: UpdateDealInput,
  ): Promise<DealDto | null> {
    const deal = this.state.deals.find(
      (d) => d.id === dealId && d.organizationId === organizationId,
    );
    if (!deal) {
      return null;
    }
    Object.assign(deal, input);
    this.persist();
    return { ...deal };
  }

  async deleteDeal(organizationId: string, dealId: string): Promise<boolean> {
    const index = this.state.deals.findIndex(
      (d) => d.id === dealId && d.organizationId === organizationId,
    );
    if (index === -1) {
      return false;
    }
    this.state.deals.splice(index, 1);
    this.persist();
    return true;
  }

  async listQuotes(organizationId: string): Promise<QuoteDto[]> {
    return this.state.quotes
      .filter((q) => q.organizationId === organizationId)
      .map((q) => ({ ...q, items: q.items.map((item) => ({ ...item })) }));
  }

  async createQuote(organizationId: string, input: CreateQuoteInput): Promise<QuoteDto> {
    const company = this.state.companies.find(
      (c) => c.id === input.companyId && c.organizationId === organizationId,
    );
    if (!company) {
      throw new Error("Entreprise cliente introuvable dans cette organisation.");
    }

    const totals = calculateBillingTotals(input.items);
    const existingCount = this.state.quotes.filter(
      (q) => q.organizationId === organizationId,
    ).length;
    const year = new Date().getFullYear();
    const number = `DEV-${year}-${String(existingCount + 1).padStart(3, "0")}`;

    const quote: QuoteDto = {
      id: makeId("quo"),
      organizationId,
      companyId: company.id,
      companyName: company.name,
      contactId: input.contactId,
      dealId: input.dealId,
      number,
      status: "BROUILLON",
      issueDate: new Date().toISOString().slice(0, 10),
      validUntil: input.validUntil,
      totalHt: totals.totalHt,
      totalVat: totals.totalVat,
      totalTtc: totals.totalTtc,
      notes: input.notes,
      items: totals.items.map((item) => ({
        id: makeId("qi"),
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        vatRate: item.vatRate,
        totalHt: item.totalHt,
      })),
    };

    this.state.quotes.unshift(quote);
    this.persist();
    return { ...quote };
  }

  async updateQuoteStatus(
    organizationId: string,
    quoteId: string,
    status: BillingStatus,
  ): Promise<QuoteDto | null> {
    const quote = this.state.quotes.find(
      (q) => q.id === quoteId && q.organizationId === organizationId,
    );
    if (!quote) {
      return null;
    }
    quote.status = status;
    this.persist();
    return { ...quote };
  }

  async convertQuoteToInvoice(
    organizationId: string,
    quoteId: string,
    dueDate?: string,
  ): Promise<InvoiceDto | null> {
    const quote = this.state.quotes.find(
      (q) => q.id === quoteId && q.organizationId === organizationId,
    );
    if (!quote) {
      return null;
    }

    const existingInvoice = this.state.invoices.find(
      (inv) => inv.quoteId === quote.id && inv.organizationId === organizationId,
    );
    if (existingInvoice) {
      return { ...existingInvoice };
    }

    const existingCount = this.state.invoices.filter(
      (inv) => inv.organizationId === organizationId,
    ).length;
    const year = new Date().getFullYear();
    const number = `FAC-${year}-${String(existingCount + 1).padStart(3, "0")}`;

    const defaultDue = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const invoice: InvoiceDto = {
      id: makeId("inv"),
      organizationId,
      companyId: quote.companyId,
      companyName: quote.companyName,
      contactId: quote.contactId,
      quoteId: quote.id,
      number,
      status: "ENVOYE",
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: dueDate ?? defaultDue,
      totalHt: quote.totalHt,
      totalVat: quote.totalVat,
      totalTtc: quote.totalTtc,
    };

    quote.status = "PAYE";
    this.state.invoices.unshift(invoice);
    this.persist();
    return { ...invoice };
  }

  async listInvoices(organizationId: string): Promise<InvoiceDto[]> {
    return this.state.invoices
      .filter((i) => i.organizationId === organizationId)
      .map((i) => ({ ...i }));
  }

  async updateInvoiceStatus(
    organizationId: string,
    invoiceId: string,
    status: BillingStatus,
  ): Promise<InvoiceDto | null> {
    const invoice = this.state.invoices.find(
      (i) => i.id === invoiceId && i.organizationId === organizationId,
    );
    if (!invoice) {
      return null;
    }
    invoice.status = status;
    if (status === "PAYE" && !invoice.paidAt) {
      invoice.paidAt = new Date().toISOString().slice(0, 10);
    }
    this.persist();
    return { ...invoice };
  }

  async deleteInvoice(organizationId: string, invoiceId: string): Promise<boolean> {
    const index = this.state.invoices.findIndex(
      (i) => i.id === invoiceId && i.organizationId === organizationId,
    );
    if (index === -1) {
      return false;
    }
    this.state.invoices.splice(index, 1);
    this.persist();
    return true;
  }

  async listTasks(organizationId: string): Promise<TaskDto[]> {
    return this.state.tasks
      .filter((t) => t.organizationId === organizationId)
      .map((t) => ({ ...t }));
  }

  async createTask(
    organizationId: string,
    assigneeId: string,
    input: CreateTaskInput,
  ): Promise<TaskDto> {
    const company = input.companyId
      ? this.state.companies.find(
          (c) => c.id === input.companyId && c.organizationId === organizationId,
        )
      : undefined;

    const task: TaskDto = {
      id: makeId("tsk"),
      organizationId,
      title: input.title,
      description: input.description,
      type: input.type,
      status: input.status,
      dueDate: input.dueDate,
      assigneeId,
      companyId: company?.id,
      companyName: company?.name,
      contactId: input.contactId,
      dealId: input.dealId,
      createdAt: new Date().toISOString(),
    };
    this.state.tasks.unshift(task);
    this.persist();
    return { ...task };
  }

  async updateTask(
    organizationId: string,
    taskId: string,
    input: UpdateTaskInput,
  ): Promise<TaskDto | null> {
    const task = this.state.tasks.find(
      (t) => t.id === taskId && t.organizationId === organizationId,
    );
    if (!task) {
      return null;
    }
    Object.assign(task, input);
    this.persist();
    return { ...task };
  }

  async deleteTask(organizationId: string, taskId: string): Promise<boolean> {
    const index = this.state.tasks.findIndex(
      (t) => t.id === taskId && t.organizationId === organizationId,
    );
    if (index === -1) {
      return false;
    }
    this.state.tasks.splice(index, 1);
    this.persist();
    return true;
  }
}
