import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Hache un mot de passe en utilisant scrypt avec un sel aléatoire de 16 octets.
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

/**
 * Vérifie un mot de passe en clair face à un hash stocké (comparaison à temps constant).
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }

  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }

  const derivedBuffer = scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedHex, "hex");

  if (derivedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(derivedBuffer, expectedBuffer);
}
