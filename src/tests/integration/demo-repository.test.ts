import { describe, expect, it } from "vitest";
import { DemoCrmRepository } from "@/lib/repository/demo-repository";

describe("DemoCrmRepository — Intégration & isolation multi-tenant", () => {
  it("isole strictement les données entre deux organisations distinctes", async () => {
    const repo = new DemoCrmRepository(":memory:");

    const created = await repo.createCompany("org_hexatech", {
      name: "Client Confidentiel HexaTech",
      city: "Bordeaux",
    });

    const hexatechCompanies = await repo.listCompanies("org_hexatech");
    const lumiereCompanies = await repo.listCompanies("org_lumiere");

    expect(hexatechCompanies.some((c) => c.id === created.id)).toBe(true);
    expect(lumiereCompanies.some((c) => c.id === created.id)).toBe(false);
    expect(await repo.getCompany("org_lumiere", created.id)).toBeNull();
    expect(await repo.deleteCompany("org_lumiere", created.id)).toBe(false);
  });

  it("crée un devis avec calcul TTC et le convertit en facture", async () => {
    const repo = new DemoCrmRepository(":memory:");

    const quote = await repo.createQuote("org_hexatech", {
      companyId: "cmp_veloce",
      validUntil: "2026-12-31",
      items: [
        { description: "Abonnement annuel", quantity: 1, unitPrice: 1000, vatRate: 20 },
      ],
    });

    expect(quote.totalHt).toBe(1000);
    expect(quote.totalVat).toBe(200);
    expect(quote.totalTtc).toBe(1200);

    const invoice = await repo.convertQuoteToInvoice("org_hexatech", quote.id);
    expect(invoice).not.toBeNull();
    expect(invoice?.totalTtc).toBe(1200);
    expect(invoice?.quoteId).toBe(quote.id);
  });
});
