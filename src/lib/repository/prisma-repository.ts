import { PrismaClient } from "@prisma/client";
import { hashPassword } from "@/lib/auth/password";
import { calculateBillingTotals } from "@/lib/billing-calc";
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

/**
 * Adaptateur de persistance PostgreSQL via Prisma ORM.
 * Chaque requête filtre strictement sur `organizationId` pour garantir l'isolation multi-tenant.
 */
export class PrismaCrmRepository implements CrmRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma ?? new PrismaClient();
  }

  async findUserByEmail(email: string): Promise<AuthenticatedUserRecord | null> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: {
        memberships: {
          include: { organization: true },
        },
      },
    });
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      memberships: user.memberships.map((m) => ({
        organizationId: m.organizationId,
        organizationName: m.organization.name,
        plan: m.organization.plan,
        role: m.role,
      })),
    };
  }

  async findUserById(userId: string): Promise<AuthenticatedUserRecord | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: { organization: true },
        },
      },
    });
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      memberships: user.memberships.map((m) => ({
        organizationId: m.organizationId,
        organizationName: m.organization.name,
        plan: m.organization.plan,
        role: m.role,
      })),
    };
  }

  async registerUserWithOrganization(input: {
    name: string;
    email: string;
    passwordHash: string;
    organizationName: string;
  }): Promise<{ user: UserDto; organization: OrganizationDto; role: Role }> {
    const slug = `${slugify(input.organizationName) || "org"}-${Date.now().toString(36)}`;
    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
          passwordHash: input.passwordHash,
        },
      });
      const org = await tx.organization.create({
        data: {
          name: input.organizationName.trim(),
          slug,
          plan: "STARTER",
        },
      });
      await tx.membership.create({
        data: {
          userId: user.id,
          organizationId: org.id,
          role: "ADMIN",
        },
      });
      return { user, org };
    });

    return {
      user: { id: result.user.id, name: result.user.name, email: result.user.email },
      organization: {
        id: result.org.id,
        name: result.org.name,
        slug: result.org.slug,
        plan: result.org.plan,
        createdAt: result.org.createdAt.toISOString(),
      },
      role: "ADMIN",
    };
  }

  async listUserMemberships(userId: string): Promise<MembershipSummaryDto[]> {
    const rows = await this.prisma.membership.findMany({
      where: { userId },
      include: { organization: true },
    });
    return rows.map((m) => ({
      organizationId: m.organizationId,
      organizationName: m.organization.name,
      plan: m.organization.plan,
      role: m.role,
    }));
  }

  async getOrganization(organizationId: string): Promise<OrganizationDto | null> {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) return null;
    return {
      id: org.id,
      name: org.name,
      slug: org.slug,
      plan: org.plan,
      createdAt: org.createdAt.toISOString(),
    };
  }

  async updateOrganization(
    organizationId: string,
    input: UpdateOrganizationInput,
  ): Promise<OrganizationDto> {
    const org = await this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.plan ? { plan: input.plan } : {}),
      },
    });
    return {
      id: org.id,
      name: org.name,
      slug: org.slug,
      plan: org.plan,
      createdAt: org.createdAt.toISOString(),
    };
  }

  async listMembers(organizationId: string): Promise<MemberDto[]> {
    const rows = await this.prisma.membership.findMany({
      where: { organizationId },
      include: { user: true },
      orderBy: { createdAt: "asc" },
    });
    return rows.map((m) => ({
      id: m.id,
      userId: m.userId,
      organizationId: m.organizationId,
      name: m.user.name,
      email: m.user.email,
      role: m.role,
      createdAt: m.createdAt.toISOString(),
    }));
  }

  async inviteMember(organizationId: string, input: InviteMemberInput): Promise<MemberDto> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name: input.name.trim(),
        email,
        passwordHash: hashPassword("Bienvenue2026!"),
      },
    });

    const membership = await this.prisma.membership.create({
      data: {
        organizationId,
        userId: user.id,
        role: input.role,
      },
      include: { user: true },
    });

    return {
      id: membership.id,
      userId: membership.userId,
      organizationId: membership.organizationId,
      name: membership.user.name,
      email: membership.user.email,
      role: membership.role,
      createdAt: membership.createdAt.toISOString(),
    };
  }

  async updateMemberRole(organizationId: string, userId: string, role: Role): Promise<MemberDto> {
    const membership = await this.prisma.membership.update({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
      data: { role },
      include: { user: true },
    });
    return {
      id: membership.id,
      userId: membership.userId,
      organizationId: membership.organizationId,
      name: membership.user.name,
      email: membership.user.email,
      role: membership.role,
      createdAt: membership.createdAt.toISOString(),
    };
  }

  async getDashboardMetrics(organizationId: string): Promise<DashboardMetricsDto> {
    const [deals, quotes, invoices, tasks] = await Promise.all([
      this.listDeals(organizationId),
      this.listQuotes(organizationId),
      this.listInvoices(organizationId),
      this.listTasks(organizationId),
    ]);

    const activeDeals = deals.filter((d) => d.stage !== "GAGNE" && d.stage !== "PERDU");
    const wonDeals = deals.filter((d) => d.stage === "GAGNE");
    const closedDeals = deals.filter((d) => d.stage === "GAGNE" || d.stage === "PERDU");

    const pendingQuotes = quotes.filter((q) => q.status === "BROUILLON" || q.status === "ENVOYE");

    return {
      pipelineAmount: activeDeals.reduce((sum, d) => sum + d.amount, 0),
      wonAmount: wonDeals.reduce((sum, d) => sum + d.amount, 0),
      conversionRate:
        closedDeals.length > 0 ? Math.round((wonDeals.length / closedDeals.length) * 100) : 0,
      pendingQuotesCount: pendingQuotes.length,
      pendingQuotesAmount: pendingQuotes.reduce((sum, q) => sum + q.totalTtc, 0),
      paidInvoicesAmount: invoices
        .filter((i) => i.status === "PAYE")
        .reduce((sum, i) => sum + i.totalTtc, 0),
      openTasksCount: tasks.filter((t) => t.status !== "TERMINE").length,
      stageBreakdown: DEAL_STAGES.map((stage) => {
        const list = deals.filter((d) => d.stage === stage);
        return {
          stage,
          count: list.length,
          amount: list.reduce((sum, d) => sum + d.amount, 0),
        };
      }),
      recentTasks: tasks.slice(0, 5),
    };
  }

  async listCompanies(organizationId: string): Promise<CompanyDto[]> {
    const rows = await this.prisma.company.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((c) => ({
      id: c.id,
      organizationId: c.organizationId,
      name: c.name,
      industry: c.industry ?? undefined,
      website: c.website ?? undefined,
      phone: c.phone ?? undefined,
      city: c.city ?? undefined,
      siret: c.siret ?? undefined,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  async getCompany(organizationId: string, companyId: string): Promise<CompanyDto | null> {
    const c = await this.prisma.company.findFirst({
      where: { id: companyId, organizationId },
    });
    if (!c) return null;
    return {
      id: c.id,
      organizationId: c.organizationId,
      name: c.name,
      industry: c.industry ?? undefined,
      website: c.website ?? undefined,
      phone: c.phone ?? undefined,
      city: c.city ?? undefined,
      siret: c.siret ?? undefined,
      createdAt: c.createdAt.toISOString(),
    };
  }

  async createCompany(organizationId: string, input: CreateCompanyInput): Promise<CompanyDto> {
    const c = await this.prisma.company.create({
      data: {
        organizationId,
        name: input.name,
        industry: input.industry,
        website: input.website,
        phone: input.phone,
        city: input.city,
        siret: input.siret,
      },
    });
    return {
      id: c.id,
      organizationId: c.organizationId,
      name: c.name,
      industry: c.industry ?? undefined,
      website: c.website ?? undefined,
      phone: c.phone ?? undefined,
      city: c.city ?? undefined,
      siret: c.siret ?? undefined,
      createdAt: c.createdAt.toISOString(),
    };
  }

  async updateCompany(
    organizationId: string,
    companyId: string,
    input: UpdateCompanyInput,
  ): Promise<CompanyDto | null> {
    const updated = await this.prisma.company.updateMany({
      where: { id: companyId, organizationId },
      data: input,
    });
    if (updated.count === 0) return null;
    return this.getCompany(organizationId, companyId);
  }

  async deleteCompany(organizationId: string, companyId: string): Promise<boolean> {
    const deleted = await this.prisma.company.deleteMany({
      where: { id: companyId, organizationId },
    });
    return deleted.count > 0;
  }

  async listContacts(organizationId: string): Promise<ContactDto[]> {
    const rows = await this.prisma.contact.findMany({
      where: { organizationId },
      include: { company: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((c) => ({
      id: c.id,
      organizationId: c.organizationId,
      companyId: c.companyId ?? undefined,
      companyName: c.company?.name,
      firstName: c.firstName,
      lastName: c.lastName,
      email: c.email,
      phone: c.phone ?? undefined,
      jobTitle: c.jobTitle ?? undefined,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  async createContact(organizationId: string, input: CreateContactInput): Promise<ContactDto> {
    const c = await this.prisma.contact.create({
      data: {
        organizationId,
        companyId: input.companyId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        jobTitle: input.jobTitle,
      },
      include: { company: true },
    });
    return {
      id: c.id,
      organizationId: c.organizationId,
      companyId: c.companyId ?? undefined,
      companyName: c.company?.name,
      firstName: c.firstName,
      lastName: c.lastName,
      email: c.email,
      phone: c.phone ?? undefined,
      jobTitle: c.jobTitle ?? undefined,
      createdAt: c.createdAt.toISOString(),
    };
  }

  async updateContact(
    organizationId: string,
    contactId: string,
    input: UpdateContactInput,
  ): Promise<ContactDto | null> {
    const updated = await this.prisma.contact.updateMany({
      where: { id: contactId, organizationId },
      data: input,
    });
    if (updated.count === 0) return null;
    const c = await this.prisma.contact.findFirst({
      where: { id: contactId, organizationId },
      include: { company: true },
    });
    if (!c) return null;
    return {
      id: c.id,
      organizationId: c.organizationId,
      companyId: c.companyId ?? undefined,
      companyName: c.company?.name,
      firstName: c.firstName,
      lastName: c.lastName,
      email: c.email,
      phone: c.phone ?? undefined,
      jobTitle: c.jobTitle ?? undefined,
      createdAt: c.createdAt.toISOString(),
    };
  }

  async deleteContact(organizationId: string, contactId: string): Promise<boolean> {
    const deleted = await this.prisma.contact.deleteMany({
      where: { id: contactId, organizationId },
    });
    return deleted.count > 0;
  }

  async listDeals(organizationId: string): Promise<DealDto[]> {
    const rows = await this.prisma.deal.findMany({
      where: { organizationId },
      include: { company: true, contact: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((d) => ({
      id: d.id,
      organizationId: d.organizationId,
      companyId: d.companyId ?? undefined,
      companyName: d.company?.name,
      contactId: d.contactId ?? undefined,
      contactName: d.contact ? `${d.contact.firstName} ${d.contact.lastName}` : undefined,
      ownerId: d.ownerId ?? undefined,
      title: d.title,
      amount: Number(d.amount),
      stage: d.stage,
      probability: d.probability,
      expectedClose: d.expectedClose?.toISOString().slice(0, 10),
      createdAt: d.createdAt.toISOString(),
    }));
  }

  async createDeal(
    organizationId: string,
    ownerId: string,
    input: CreateDealInput,
  ): Promise<DealDto> {
    const d = await this.prisma.deal.create({
      data: {
        organizationId,
        ownerId,
        title: input.title,
        amount: input.amount,
        stage: input.stage,
        probability: input.probability,
        companyId: input.companyId,
        contactId: input.contactId,
        expectedClose: input.expectedClose ? new Date(input.expectedClose) : undefined,
      },
      include: { company: true, contact: true },
    });
    return {
      id: d.id,
      organizationId: d.organizationId,
      companyId: d.companyId ?? undefined,
      companyName: d.company?.name,
      contactId: d.contactId ?? undefined,
      contactName: d.contact ? `${d.contact.firstName} ${d.contact.lastName}` : undefined,
      ownerId: d.ownerId ?? undefined,
      title: d.title,
      amount: Number(d.amount),
      stage: d.stage,
      probability: d.probability,
      expectedClose: d.expectedClose?.toISOString().slice(0, 10),
      createdAt: d.createdAt.toISOString(),
    };
  }

  async updateDeal(
    organizationId: string,
    dealId: string,
    input: UpdateDealInput,
  ): Promise<DealDto | null> {
    const updated = await this.prisma.deal.updateMany({
      where: { id: dealId, organizationId },
      data: {
        ...input,
        expectedClose: input.expectedClose ? new Date(input.expectedClose) : undefined,
      },
    });
    if (updated.count === 0) return null;
    const d = await this.prisma.deal.findFirst({
      where: { id: dealId, organizationId },
      include: { company: true, contact: true },
    });
    if (!d) return null;
    return {
      id: d.id,
      organizationId: d.organizationId,
      companyId: d.companyId ?? undefined,
      companyName: d.company?.name,
      contactId: d.contactId ?? undefined,
      contactName: d.contact ? `${d.contact.firstName} ${d.contact.lastName}` : undefined,
      ownerId: d.ownerId ?? undefined,
      title: d.title,
      amount: Number(d.amount),
      stage: d.stage,
      probability: d.probability,
      expectedClose: d.expectedClose?.toISOString().slice(0, 10),
      createdAt: d.createdAt.toISOString(),
    };
  }

  async deleteDeal(organizationId: string, dealId: string): Promise<boolean> {
    const deleted = await this.prisma.deal.deleteMany({
      where: { id: dealId, organizationId },
    });
    return deleted.count > 0;
  }

  async listQuotes(organizationId: string): Promise<QuoteDto[]> {
    const rows = await this.prisma.quote.findMany({
      where: { organizationId },
      include: { company: true, items: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((q) => ({
      id: q.id,
      organizationId: q.organizationId,
      companyId: q.companyId,
      companyName: q.company.name,
      contactId: q.contactId ?? undefined,
      dealId: q.dealId ?? undefined,
      number: q.number,
      status: q.status,
      issueDate: q.issueDate.toISOString().slice(0, 10),
      validUntil: q.validUntil.toISOString().slice(0, 10),
      totalHt: Number(q.totalHt),
      totalVat: Number(q.totalVat),
      totalTtc: Number(q.totalTtc),
      notes: q.notes ?? undefined,
      items: q.items.map((item) => ({
        id: item.id,
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        vatRate: Number(item.vatRate),
        totalHt: Number(item.totalHt),
      })),
    }));
  }

  async createQuote(organizationId: string, input: CreateQuoteInput): Promise<QuoteDto> {
    const totals = calculateBillingTotals(input.items);
    const quote = await this.prisma.$transaction(async (tx) => {
      const count = await tx.quote.count({ where: { organizationId } });
      const number = `DEV-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;
      return tx.quote.create({
        data: {
          organizationId,
          companyId: input.companyId,
          contactId: input.contactId,
          dealId: input.dealId,
          number,
          validUntil: new Date(input.validUntil),
          notes: input.notes,
          totalHt: totals.totalHt,
          totalVat: totals.totalVat,
          totalTtc: totals.totalTtc,
          items: {
            create: totals.items.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              vatRate: item.vatRate,
              totalHt: item.totalHt,
            })),
          },
        },
        include: { company: true, items: true },
      });
    });

    return {
      id: quote.id,
      organizationId: quote.organizationId,
      companyId: quote.companyId,
      companyName: quote.company.name,
      contactId: quote.contactId ?? undefined,
      dealId: quote.dealId ?? undefined,
      number: quote.number,
      status: quote.status,
      issueDate: quote.issueDate.toISOString().slice(0, 10),
      validUntil: quote.validUntil.toISOString().slice(0, 10),
      totalHt: Number(quote.totalHt),
      totalVat: Number(quote.totalVat),
      totalTtc: Number(quote.totalTtc),
      notes: quote.notes ?? undefined,
      items: quote.items.map((item) => ({
        id: item.id,
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        vatRate: Number(item.vatRate),
        totalHt: Number(item.totalHt),
      })),
    };
  }

  async updateQuoteStatus(
    organizationId: string,
    quoteId: string,
    status: BillingStatus,
  ): Promise<QuoteDto | null> {
    const updated = await this.prisma.quote.updateMany({
      where: { id: quoteId, organizationId },
      data: { status },
    });
    if (updated.count === 0) return null;
    const rows = await this.listQuotes(organizationId);
    return rows.find((q) => q.id === quoteId) ?? null;
  }

  async convertQuoteToInvoice(
    organizationId: string,
    quoteId: string,
    dueDate?: string,
  ): Promise<InvoiceDto | null> {
    const invoice = await this.prisma.$transaction(async (tx) => {
      const quote = await tx.quote.findFirst({
        where: { id: quoteId, organizationId },
        include: { company: true, invoice: true },
      });
      if (!quote) return null;
      if (quote.invoice) {
        return { ...quote.invoice, company: quote.company };
      }
      const count = await tx.invoice.count({ where: { organizationId } });
      const number = `FAC-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;
      const created = await tx.invoice.create({
        data: {
          organizationId,
          companyId: quote.companyId,
          contactId: quote.contactId,
          quoteId: quote.id,
          number,
          status: "ENVOYE",
          dueDate: dueDate
            ? new Date(dueDate)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          totalHt: quote.totalHt,
          totalVat: quote.totalVat,
          totalTtc: quote.totalTtc,
        },
        include: { company: true },
      });
      await tx.quote.update({ where: { id: quote.id }, data: { status: "PAYE" } });
      return created;
    });

    if (!invoice) return null;
    return {
      id: invoice.id,
      organizationId: invoice.organizationId,
      companyId: invoice.companyId,
      companyName: invoice.company.name,
      contactId: invoice.contactId ?? undefined,
      quoteId: invoice.quoteId ?? undefined,
      number: invoice.number,
      status: invoice.status,
      issueDate: invoice.issueDate.toISOString().slice(0, 10),
      dueDate: invoice.dueDate.toISOString().slice(0, 10),
      paidAt: invoice.paidAt?.toISOString().slice(0, 10),
      totalHt: Number(invoice.totalHt),
      totalVat: Number(invoice.totalVat),
      totalTtc: Number(invoice.totalTtc),
    };
  }

  async listInvoices(organizationId: string): Promise<InvoiceDto[]> {
    const rows = await this.prisma.invoice.findMany({
      where: { organizationId },
      include: { company: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((i) => ({
      id: i.id,
      organizationId: i.organizationId,
      companyId: i.companyId,
      companyName: i.company.name,
      contactId: i.contactId ?? undefined,
      quoteId: i.quoteId ?? undefined,
      number: i.number,
      status: i.status,
      issueDate: i.issueDate.toISOString().slice(0, 10),
      dueDate: i.dueDate.toISOString().slice(0, 10),
      paidAt: i.paidAt?.toISOString().slice(0, 10),
      totalHt: Number(i.totalHt),
      totalVat: Number(i.totalVat),
      totalTtc: Number(i.totalTtc),
    }));
  }

  async updateInvoiceStatus(
    organizationId: string,
    invoiceId: string,
    status: BillingStatus,
  ): Promise<InvoiceDto | null> {
    const updated = await this.prisma.invoice.updateMany({
      where: { id: invoiceId, organizationId },
      data: {
        status,
        paidAt: status === "PAYE" ? new Date() : undefined,
      },
    });
    if (updated.count === 0) return null;
    const rows = await this.listInvoices(organizationId);
    return rows.find((i) => i.id === invoiceId) ?? null;
  }

  async deleteInvoice(organizationId: string, invoiceId: string): Promise<boolean> {
    const deleted = await this.prisma.invoice.deleteMany({
      where: { id: invoiceId, organizationId },
    });
    return deleted.count > 0;
  }

  async listTasks(organizationId: string): Promise<TaskDto[]> {
    const rows = await this.prisma.activityTask.findMany({
      where: { organizationId },
      include: { company: true },
      orderBy: { dueDate: "asc" },
    });
    return rows.map((t) => ({
      id: t.id,
      organizationId: t.organizationId,
      title: t.title,
      description: t.description ?? undefined,
      type: t.type,
      status: t.status,
      dueDate: t.dueDate.toISOString().slice(0, 10),
      assigneeId: t.assigneeId ?? undefined,
      companyId: t.companyId ?? undefined,
      companyName: t.company?.name,
      contactId: t.contactId ?? undefined,
      dealId: t.dealId ?? undefined,
      createdAt: t.createdAt.toISOString(),
    }));
  }

  async createTask(
    organizationId: string,
    assigneeId: string,
    input: CreateTaskInput,
  ): Promise<TaskDto> {
    const t = await this.prisma.activityTask.create({
      data: {
        organizationId,
        assigneeId,
        title: input.title,
        description: input.description,
        type: input.type,
        status: input.status,
        dueDate: new Date(input.dueDate),
        companyId: input.companyId,
        contactId: input.contactId,
        dealId: input.dealId,
      },
      include: { company: true },
    });
    return {
      id: t.id,
      organizationId: t.organizationId,
      title: t.title,
      description: t.description ?? undefined,
      type: t.type,
      status: t.status,
      dueDate: t.dueDate.toISOString().slice(0, 10),
      assigneeId: t.assigneeId ?? undefined,
      companyId: t.companyId ?? undefined,
      companyName: t.company?.name,
      contactId: t.contactId ?? undefined,
      dealId: t.dealId ?? undefined,
      createdAt: t.createdAt.toISOString(),
    };
  }

  async updateTask(
    organizationId: string,
    taskId: string,
    input: UpdateTaskInput,
  ): Promise<TaskDto | null> {
    const updated = await this.prisma.activityTask.updateMany({
      where: { id: taskId, organizationId },
      data: {
        ...input,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      },
    });
    if (updated.count === 0) return null;
    const rows = await this.listTasks(organizationId);
    return rows.find((t) => t.id === taskId) ?? null;
  }

  async deleteTask(organizationId: string, taskId: string): Promise<boolean> {
    const deleted = await this.prisma.activityTask.deleteMany({
      where: { id: taskId, organizationId },
    });
    return deleted.count > 0;
  }
}
