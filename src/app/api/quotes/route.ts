import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";
import { createQuoteSchema } from "@/lib/schemas/billing";

export async function GET(): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "crm:read");
    const repo = getCrmRepository();
    const quotes = await repo.listQuotes(ctx.organizationId);
    return NextResponse.json(quotes);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "quote:write");
    const body = await request.json();
    const input = createQuoteSchema.parse(body);
    const repo = getCrmRepository();
    const created = await repo.createQuote(ctx.organizationId, input);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
