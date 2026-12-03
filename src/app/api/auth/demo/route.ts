import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { getCrmRepository } from "@/lib/repository";
import { DEMO_ADMIN_EMAIL } from "@/lib/repository/demo-seed";

export async function POST(): Promise<NextResponse> {
  try {
    const repo = getCrmRepository();
    const user = await repo.findUserByEmail(DEMO_ADMIN_EMAIL);

    if (!user || user.memberships.length === 0) {
      return NextResponse.json(
        { error: "Compte de démonstration indisponible." },
        { status: 404 },
      );
    }

    const firstMembership = user.memberships[0];
    if (!firstMembership) {
      return NextResponse.json({ error: "Organisation démo introuvable." }, { status: 404 });
    }

    const token = createSessionToken(user.id, firstMembership.organizationId);
    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email },
      organizationId: firstMembership.organizationId,
      role: firstMembership.role,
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
