import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { hashPassword } from "@/lib/auth/password";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { getCrmRepository } from "@/lib/repository";
import { registerSchema } from "@/lib/schemas/auth";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const input = registerSchema.parse(body);
    const repo = getCrmRepository();

    const created = await repo.registerUserWithOrganization({
      name: input.name,
      email: input.email,
      passwordHash: hashPassword(input.password),
      organizationName: input.organizationName,
    });

    const token = createSessionToken(created.user.id, created.organization.id);
    const response = NextResponse.json(created, { status: 201 });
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
