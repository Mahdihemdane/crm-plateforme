import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { assertPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";
import { inviteMemberSchema, updateMemberRoleSchema } from "@/lib/schemas/organization";

export async function GET(): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "crm:read");
    const repo = getCrmRepository();
    const members = await repo.listMembers(ctx.organizationId);
    return NextResponse.json(members);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "members:manage");
    const body = await request.json();
    const input = inviteMemberSchema.parse(body);
    const repo = getCrmRepository();
    const member = await repo.inviteMember(ctx.organizationId, input);
    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    assertPermission(ctx.role, "members:manage");
    const body = await request.json();
    const input = updateMemberRoleSchema.parse(body);
    const repo = getCrmRepository();
    const member = await repo.updateMemberRole(ctx.organizationId, input.userId, input.role);
    return NextResponse.json(member);
  } catch (error) {
    return handleApiError(error);
  }
}
