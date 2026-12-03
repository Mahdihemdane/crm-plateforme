import { describe, expect, it } from "vitest";
import { createQuoteSchema } from "@/lib/schemas/billing";
import { createCompanySchema } from "@/lib/schemas/company";
import { createDealSchema } from "@/lib/schemas/deal";

describe("Schémas de validation Zod", () => {
  it("valide une société avec SIRET de 14 chiffres et rejette un SIRET invalide", () => {
    const valid = createCompanySchema.safeParse({
      name: "NovaTech SAS",
      siret: "84215975300018",
      website: "https://novatech.fr",
    });
    expect(valid.success).toBe(true);

    const invalidSiret = createCompanySchema.safeParse({
      name: "NovaTech SAS",
      siret: "1234",
    });
    expect(invalidSiret.success).toBe(false);
  });

  it("rejette un devis sans ligne de facturation", () => {
    const invalid = createQuoteSchema.safeParse({
      companyId: "cmp_1",
      validUntil: "2026-12-31",
      items: [],
    });
    expect(invalid.success).toBe(false);
  });

  it("rejette une opportunité avec montant négatif", () => {
    const invalid = createDealSchema.safeParse({
      title: "Contrat test",
      amount: -500,
    });
    expect(invalid.success).toBe(false);
  });
});
