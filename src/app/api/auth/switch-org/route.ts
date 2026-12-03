import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireTenantContext } from "@/lib/auth/context";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { getCrmRepository } from "@/lib/repository";
import { switchOrgSchema } from "@/lib/schemas/auth";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const ctx = await requireTenantContext();
    const body = await request.json();
    const input = switchOrgSchema.parse(body);

    const repo = getCrmRepository();
    const memberships = await repo.listUserMemberships(ctx.userId);
    const target = memberships.find((m) => m.organizationId === input.organizationId);

    if (!target) {
      return NextResponse.json(
        { error: "Vous n'êtes pas membre de cette organisation." },
        { status: 403 },
      );
    }

    const token = createSessionToken(ctx.userId, target.organizationId);
    const response = NextResponse.json({
      organizationId: target.organizationId,
      organizationName: target.organizationName,
      role: target.role,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
