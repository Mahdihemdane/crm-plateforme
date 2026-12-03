import { describe, expect, it } from "vitest";
import { assertPermission, ForbiddenError, hasPermission } from "@/lib/auth/rbac";

describe("RBAC multi-tenant", () => {
  it("autorise toutes les actions pour ADMIN", () => {
    expect(hasPermission("ADMIN", "org:manage")).toBe(true);
    expect(hasPermission("ADMIN", "members:manage")).toBe(true);
    expect(hasPermission("ADMIN", "invoice:delete")).toBe(true);
  });

  it("restreint la gestion d'organisation et de membres pour MANAGER et COMMERCIAL", () => {
    expect(hasPermission("MANAGER", "invoice:write")).toBe(true);
    expect(hasPermission("MANAGER", "org:manage")).toBe(false);
    expect(hasPermission("COMMERCIAL", "deal:write")).toBe(true);
    expect(hasPermission("COMMERCIAL", "company:delete")).toBe(false);
    expect(hasPermission("COMMERCIAL", "members:manage")).toBe(false);
  });

  it("lève ForbiddenError lorsque la permission est absente", () => {
    expect(() => assertPermission("COMMERCIAL", "org:manage")).toThrow(ForbiddenError);
    expect(() => assertPermission("ADMIN", "org:manage")).not.toThrow();
  });
});
