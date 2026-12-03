import { readSessionFromCookies, type TenantContext } from "@/lib/auth/session";
import { getCrmRepository } from "@/lib/repository";

export class UnauthorizedError extends Error {
  constructor(message = "Authentification requise.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Résout le contexte multi-tenant de l'utilisateur courant à partir du cookie de session.
 * Retourne null si aucune session valide n'existe ou si l'utilisateur n'est plus membre.
 */
export async function getOptionalTenantContext(): Promise<TenantContext | null> {
  const session = await readSessionFromCookies();
  if (!session) {
    return null;
  }

  const repo = getCrmRepository();
  const user = await repo.findUserById(session.userId);
  if (!user) {
    return null;
  }

  const membership = user.memberships.find((m) => m.organizationId === session.organizationId);
  if (!membership) {
    return null;
  }

  return {
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    organizationId: membership.organizationId,
    organizationName: membership.organizationName,
    role: membership.role,
  };
}

/**
 * Exige un contexte locataire valide ou lève UnauthorizedError.
 */
export async function requireTenantContext(): Promise<TenantContext> {
  const context = await getOptionalTenantContext();
  if (!context) {
    throw new UnauthorizedError();
  }
  return context;
}
