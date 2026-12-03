import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/auth/session";

describe("Jetons de session HMAC-SHA256", () => {
  it("signe et vérifie un jeton valide", () => {
    const token = createSessionToken("usr_mahdi", "org_hexatech", 3600);
    const payload = verifySessionToken(token);

    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe("usr_mahdi");
    expect(payload?.organizationId).toBe("org_hexatech");
  });

  it("rejette un jeton altéré ou expiré", () => {
    const token = createSessionToken("usr_mahdi", "org_hexatech", 3600);
    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifySessionToken(tampered)).toBeNull();

    const expired = createSessionToken("usr_mahdi", "org_hexatech", -10);
    expect(verifySessionToken(expired)).toBeNull();
  });
});
