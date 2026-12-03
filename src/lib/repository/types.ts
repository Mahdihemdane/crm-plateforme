import type {
  BillingStatus,
  CreateQuoteInput,
  QuoteItemInput,
} from "@/lib/schemas/billing";
import type { CreateCompanyInput, UpdateCompanyInput } from "@/lib/schemas/company";
import type { CreateContactInput, UpdateContactInput } from "@/lib/schemas/contact";
import type { CreateDealInput, DealStage, UpdateDealInput } from "@/lib/schemas/deal";
import type {
  InviteMemberInput,
  PlanTier,
  Role,
  UpdateOrganizationInput,
} from "@/lib/schemas/organization";
import type { CreateTaskInput, TaskStatus, TaskType, UpdateTaskInput } from "@/lib/schemas/task";

export interface OrganizationDto {
  id: string;
  name: string;
  slug: string;
  plan: PlanTier;
  createdAt: string;
}

export interface UserDto {
  id: string;
  name: string;
  email: string;
}

export interface MemberDto {
  id: string;
  userId: string;
  organizationId: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface MembershipSummaryDto {
  organizationId: string;
  organizationName: string;
  plan: PlanTier;
  role: Role;
}

export interface CompanyDto {
  id: string;
  organizationId: string;
  name: string;
  industry?: string;
  website?: string;
  phone?: string;
  city?: string;
  siret?: string;
  createdAt: string;
}

export interface ContactDto {
  id: string;
  organizationId: string;
  companyId?: string;
  companyName?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  jobTitle?: string;
  createdAt: string;
}

export interface DealDto {
  id: string;
  organizationId: string;
  companyId?: string;
  companyName?: string;
  contactId?: string;
  contactName?: string;
  ownerId?: string;
  title: string;
  amount: number;
  stage: DealStage;
  probability: number;
  expectedClose?: string;
  createdAt: string;
}

export interface QuoteItemDto extends QuoteItemInput {
  id: string;
  totalHt: number;
}

export interface QuoteDto {
  id: string;
  organizationId: string;
  companyId: string;
  companyName?: string;
  contactId?: string;
  dealId?: string;
  number: string;
  status: BillingStatus;
  issueDate: string;
  validUntil: string;
  totalHt: number;
  totalVat: number;
  totalTtc: number;
  notes?: string;
  items: QuoteItemDto[];
}

export interface InvoiceDto {
  id: string;
  organizationId: string;
  companyId: string;
  companyName?: string;
  contactId?: string;
  quoteId?: string;
  number: string;
  status: BillingStatus;
  issueDate: string;
  dueDate: string;
  paidAt?: string;
  totalHt: number;
  totalVat: number;
  totalTtc: number;
}

export interface TaskDto {
  id: string;
  organizationId: string;
  title: string;
  description?: string;
  type: TaskType;
  status: TaskStatus;
  dueDate: string;
  assigneeId?: string;
  companyId?: string;
  companyName?: string;
  contactId?: string;
  dealId?: string;
  createdAt: string;
}

export interface DashboardMetricsDto {
  pipelineAmount: number;
  wonAmount: number;
  conversionRate: number;
  pendingQuotesCount: number;
  pendingQuotesAmount: number;
  paidInvoicesAmount: number;
  openTasksCount: number;
  stageBreakdown: Array<{
    stage: DealStage;
    count: number;
    amount: number;
  }>;
  recentTasks: TaskDto[];
}

export interface AuthenticatedUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  memberships: MembershipSummaryDto[];
}

export interface CrmRepository {
  findUserByEmail(email: string): Promise<AuthenticatedUserRecord | null>;
  findUserById(userId: string): Promise<AuthenticatedUserRecord | null>;
  registerUserWithOrganization(input: {
    name: string;
    email: string;
    passwordHash: string;
    organizationName: string;
  }): Promise<{ user: UserDto; organization: OrganizationDto; role: Role }>;
  listUserMemberships(userId: string): Promise<MembershipSummaryDto[]>;

  getOrganization(organizationId: string): Promise<OrganizationDto | null>;
  updateOrganization(
    organizationId: string,
    input: UpdateOrganizationInput,
  ): Promise<OrganizationDto>;
  listMembers(organizationId: string): Promise<MemberDto[]>;
  inviteMember(organizationId: string, input: InviteMemberInput): Promise<MemberDto>;
  updateMemberRole(organizationId: string, userId: string, role: Role): Promise<MemberDto>;

  getDashboardMetrics(organizationId: string): Promise<DashboardMetricsDto>;

  listCompanies(organizationId: string): Promise<CompanyDto[]>;
  getCompany(organizationId: string, companyId: string): Promise<CompanyDto | null>;
  createCompany(organizationId: string, input: CreateCompanyInput): Promise<CompanyDto>;
  updateCompany(
    organizationId: string,
    companyId: string,
    input: UpdateCompanyInput,
  ): Promise<CompanyDto | null>;
  deleteCompany(organizationId: string, companyId: string): Promise<boolean>;

  listContacts(organizationId: string): Promise<ContactDto[]>;
  createContact(organizationId: string, input: CreateContactInput): Promise<ContactDto>;
  updateContact(
    organizationId: string,
    contactId: string,
    input: UpdateContactInput,
  ): Promise<ContactDto | null>;
  deleteContact(organizationId: string, contactId: string): Promise<boolean>;

  listDeals(organizationId: string): Promise<DealDto[]>;
  createDeal(organizationId: string, ownerId: string, input: CreateDealInput): Promise<DealDto>;
  updateDeal(
    organizationId: string,
    dealId: string,
    input: UpdateDealInput,
  ): Promise<DealDto | null>;
  deleteDeal(organizationId: string, dealId: string): Promise<boolean>;

  listQuotes(organizationId: string): Promise<QuoteDto[]>;
  createQuote(organizationId: string, input: CreateQuoteInput): Promise<QuoteDto>;
  updateQuoteStatus(
    organizationId: string,
    quoteId: string,
    status: BillingStatus,
  ): Promise<QuoteDto | null>;
  convertQuoteToInvoice(
    organizationId: string,
    quoteId: string,
    dueDate?: string,
  ): Promise<InvoiceDto | null>;

  listInvoices(organizationId: string): Promise<InvoiceDto[]>;
  updateInvoiceStatus(
    organizationId: string,
    invoiceId: string,
    status: BillingStatus,
  ): Promise<InvoiceDto | null>;
  deleteInvoice(organizationId: string, invoiceId: string): Promise<boolean>;

  listTasks(organizationId: string): Promise<TaskDto[]>;
  createTask(organizationId: string, assigneeId: string, input: CreateTaskInput): Promise<TaskDto>;
  updateTask(
    organizationId: string,
    taskId: string,
    input: UpdateTaskInput,
  ): Promise<TaskDto | null>;
  deleteTask(organizationId: string, taskId: string): Promise<boolean>;
}
