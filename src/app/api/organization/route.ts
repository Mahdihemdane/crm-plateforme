import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";
import { updateOrganizationSchema } from "@/lib/schemas/organization";

export async function GET(): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "crm:read");
    const repo = getCrmRepository();
    const organization = await repo.getOrganization(ctx.organizationId);
    if (!organization) {
      return NextResponse.json({ error: "Organisation introuvable." }, { status: 404 });
    }
    return NextResponse.json(organization);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "org:manage");
    const body = await request.json();
    const input = updateOrganizationSchema.parse(body);
    const repo = getCrmRepository();
    const updated = await repo.updateOrganization(ctx.organizationId, input);
    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
