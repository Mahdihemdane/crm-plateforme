import { describe, expect, it } from "vitest";
import { calculateBillingTotals, roundCents } from "@/lib/billing-calc";

describe("calculateBillingTotals", () => {
  it("calcule correctement HT, TVA et TTC sur plusieurs lignes multi-taux", () => {
    const result = calculateBillingTotals([
      { description: "Licence CRM Pro", quantity: 2, unitPrice: 1200, vatRate: 20 },
      { description: "Support prioritaire", quantity: 1.5, unitPrice: 199.99, vatRate: 10 },
    ]);

    expect(result.items[0]?.totalHt).toBe(2400);
    expect(result.items[1]?.totalHt).toBe(299.99);
    expect(result.totalHt).toBe(2699.99);
    expect(result.totalVat).toBe(510);
    expect(result.totalTtc).toBe(3209.99);
  });

  it("gère une liste vide sans erreur", () => {
    const result = calculateBillingTotals([]);
    expect(result.totalHt).toBe(0);
    expect(result.totalVat).toBe(0);
    expect(result.totalTtc).toBe(0);
  });

  it("arrondit proprement les centimes flottants", () => {
    expect(roundCents(1.005)).toBe(1.01);
    expect(roundCents(10.234)).toBe(10.23);
  });
});
