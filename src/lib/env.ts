import { z } from "zod";

/**
 * Schéma de validation des variables d'environnement de l'application.
 * En mode développement ou test, des valeurs par défaut sûres sont appliquées pour le mode démo.
 */
const envSchema = z.object({
  CRM_STORAGE_MODE: z.enum(["demo", "prisma"]).default("demo"),
  AUTH_SECRET: z
    .string()
    .min(16, "AUTH_SECRET doit contenir au moins 16 caractères.")
    .default("dev-secret-crm-platform-change-in-prod-2026"),
  DATABASE_URL: z.string().optional(),
  CRM_DEMO_DATA_PATH: z.string().default(".data/crm-demo.json"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

/**
 * Retourne la configuration d'environnement validée par Zod.
 */
export function getEnv(): AppEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse({
    CRM_STORAGE_MODE: process.env.CRM_STORAGE_MODE,
    AUTH_SECRET: process.env.AUTH_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
    CRM_DEMO_DATA_PATH: process.env.CRM_DEMO_DATA_PATH,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });

  if (!parsed.success) {
    throw new Error(
      `Configuration d'environnement invalide : ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join(", ")}`,
    );
  }

  if (parsed.data.CRM_STORAGE_MODE === "prisma" && !parsed.data.DATABASE_URL) {
    throw new Error("DATABASE_URL est obligatoire lorsque CRM_STORAGE_MODE=prisma.");
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

/**
 * Réinitialise le cache d'environnement (utile pour les tests unitaires).
 */
export function resetEnvCache(): void {
  cachedEnv = null;
}
