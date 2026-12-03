import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";
import { createCompanySchema } from "@/lib/schemas/company";

export async function GET(): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "crm:read");
    const repo = getCrmRepository();
    const companies = await repo.listCompanies(ctx.organizationId);
    return NextResponse.json(companies);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "company:write");
    const body = await request.json();
    const input = createCompanySchema.parse(body);
    const repo = getCrmRepository();
    const created = await repo.createCompany(ctx.organizationId, input);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
