import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";
import { updateDealSchema } from "@/lib/schemas/deal";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "deal:write");
    const { id } = await params;
    const body = await request.json();
    const input = updateDealSchema.parse(body);
    const repo = getCrmRepository();
    const updated = await repo.updateDeal(ctx.organizationId, id, input);
    if (!updated) {
      return NextResponse.json({ error: "Opportunité introuvable." }, { status: 404 });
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
    assertPermission(ctx.role, "deal:delete");
    const { id } = await params;
    const repo = getCrmRepository();
    const deleted = await repo.deleteDeal(ctx.organizationId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Opportunité introuvable." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
