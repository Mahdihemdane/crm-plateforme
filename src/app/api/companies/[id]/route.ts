import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";
import { updateCompanySchema } from "@/lib/schemas/company";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "crm:read");
    const { id } = await params;
    const repo = getCrmRepository();
    const company = await repo.getCompany(ctx.organizationId, id);
    if (!company) {
      return NextResponse.json({ error: "Entreprise introuvable." }, { status: 404 });
    }
    return NextResponse.json(company);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "company:write");
    const { id } = await params;
    const body = await request.json();
    const input = updateCompanySchema.parse(body);
    const repo = getCrmRepository();
    const updated = await repo.updateCompany(ctx.organizationId, id, input);
    if (!updated) {
      return NextResponse.json({ error: "Entreprise introuvable." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "company:delete");
    const { id } = await params;
    const repo = getCrmRepository();
    const deleted = await repo.deleteCompany(ctx.organizationId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Entreprise introuvable." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
