import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getEnv } from "@/lib/env";
import type { Role } from "@/lib/schemas/organization";

export const SESSION_COOKIE_NAME = "crm_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 jours

/**
 * Charge utile signée contenue dans le cookie de session.
 */
export interface SessionPayload {
  userId: string;
  organizationId: string;
  exp: number;
}

/**
 * Contexte locataire vérifié côté serveur pour chaque requête authentifiée.
 */
export interface TenantContext {
  userId: string;
  userName: string;
  userEmail: string;
  organizationId: string;
  organizationName: string;
  role: Role;
}

function signPayload(encodedPayload: string): string {
  const secret = getEnv().AUTH_SECRET;
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

/**
 * Crée un jeton de session signé HMAC-SHA256.
 */
export function createSessionToken(
  userId: string,
  organizationId: string,
  ttlSeconds = SESSION_TTL_SECONDS,
): string {
  const payload: SessionPayload = {
    userId,
    organizationId,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

/**
 * Vérifie et décode un jeton de session. Retourne null s'il est invalide ou expiré.
 */
export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) {
    return null;
  }

  const expectedSig = signPayload(encoded);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (providedBuf.length !== expectedBuf.length) {
    return null;
  }

  if (!timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.userId || !parsed.organizationId || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Lit le jeton de session depuis les cookies Next.js (Server Components / Route Handlers).
 */
export async function readSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}
