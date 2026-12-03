import { getEnv } from "@/lib/env";
import { DemoCrmRepository } from "@/lib/repository/demo-repository";
import { PrismaCrmRepository } from "@/lib/repository/prisma-repository";
import type { CrmRepository } from "@/lib/repository/types";

let repositoryInstance: CrmRepository | null = null;

/**
 * Retourne le singleton CrmRepository selon `CRM_STORAGE_MODE` (`demo` ou `prisma`).
 */
export function getCrmRepository(): CrmRepository {
  if (repositoryInstance) {
    return repositoryInstance;
  }

  const env = getEnv();
  repositoryInstance =
    env.CRM_STORAGE_MODE === "prisma" ? new PrismaCrmRepository() : new DemoCrmRepository();
  return repositoryInstance;
}

/**
 * Permet de réinitialiser le singleton (utile en tests d'intégration).
 */
export function resetCrmRepository(): void {
  repositoryInstance = null;
}
