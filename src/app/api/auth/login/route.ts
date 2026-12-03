import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { getCrmRepository } from "@/lib/repository";
import { loginSchema } from "@/lib/schemas/auth";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const input = loginSchema.parse(body);
    const repo = getCrmRepository();
    const user = await repo.findUserByEmail(input.email);

    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Identifiants incorrects. Vérifiez votre e-mail et votre mot de passe." },
        { status: 401 },
      );
    }

    const firstMembership = user.memberships[0];
    if (!firstMembership) {
      return NextResponse.json(
        { error: "Aucune organisation associée à ce compte." },
        { status: 403 },
      );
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
