import type { Role } from "@/lib/schemas/organization";

export type CrmPermission =
  | "crm:read"
  | "company:write"
  | "company:delete"
  | "contact:write"
  | "contact:delete"
  | "deal:write"
  | "deal:delete"
  | "quote:write"
  | "invoice:write"
  | "invoice:delete"
  | "task:write"
  | "org:manage"
  | "members:manage";

const ROLE_PERMISSIONS: Record<Role, ReadonlySet<CrmPermission>> = {
  ADMIN: new Set<CrmPermission>([
    "crm:read",
    "company:write",
    "company:delete",
    "contact:write",
    "contact:delete",
    "deal:write",
    "deal:delete",
    "quote:write",
    "invoice:write",
    "invoice:delete",
    "task:write",
    "org:manage",
    "members:manage",
  ]),
  MANAGER: new Set<CrmPermission>([
    "crm:read",
    "company:write",
    "company:delete",
    "contact:write",
    "contact:delete",
    "deal:write",
    "deal:delete",
    "quote:write",
    "invoice:write",
    "task:write",
  ]),
  COMMERCIAL: new Set<CrmPermission>([
    "crm:read",
    "company:write",
    "contact:write",
    "deal:write",
    "quote:write",
    "task:write",
  ]),
};

/**
 * Erreur métier levée lorsqu'un utilisateur ne dispose pas des droits requis.
 */
export class ForbiddenError extends Error {
  constructor(message = "Accès refusé : droits insuffisants pour cette action.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Vérifie si un rôle possède une permission donnée.
 */
export function hasPermission(role: Role, permission: CrmPermission): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}

/**
 * Exige une permission donnée ou lève une ForbiddenError.
 */
export function assertPermission(role: Role, permission: CrmPermission): void {
  if (!hasPermission(role, permission)) {
    throw new ForbiddenError();
  }
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrateur",
  MANAGER: "Manager",
  COMMERCIAL: "Commercial",
};
