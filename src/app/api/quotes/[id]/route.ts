import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";
import { updateBillingStatusSchema } from "@/lib/schemas/billing";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "quote:write");
    const { id } = await params;
    const body = await request.json();
    const input = updateBillingStatusSchema.parse(body);
    const repo = getCrmRepository();
    const updated = await repo.updateQuoteStatus(ctx.organizationId, id, input.status);
    if (!updated) {
      return NextResponse.json({ error: "Devis introuvable." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "invoice:write");
    const { id } = await params;
    const repo = getCrmRepository();
    const invoice = await repo.convertQuoteToInvoice(ctx.organizationId, id);
    if (!invoice) {
      return NextResponse.json({ error: "Devis introuvable." }, { status: 404 });
    }
    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
