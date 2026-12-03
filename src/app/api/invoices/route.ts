import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";

export async function GET(): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "crm:read");
    const repo = getCrmRepository();
    const invoices = await repo.listInvoices(ctx.organizationId);
    return NextResponse.json(invoices);
  } catch (error) {
    return handleApiError(error);
  }
}
