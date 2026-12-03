import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KanbanBoard } from "@/components/pipeline/kanban-board";
import type { CompanyDto, DealDto } from "@/lib/repository/types";

const COMPANIES: CompanyDto[] = [
  {
    id: "cmp_1",
    organizationId: "org_1",
    name: "Véloce Logistique",
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

const DEALS: DealDto[] = [
  {
    id: "deal_1",
    organizationId: "org_1",
    companyId: "cmp_1",
    companyName: "Véloce Logistique",
    title: "Déploiement CRM National",
    amount: 15000,
    stage: "PROPOSITION",
    probability: 60,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "deal_2",
    organizationId: "org_1",
    title: "Audit Commercial",
    amount: 4500,
    stage: "NOUVEAU",
    probability: 20,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

describe("KanbanBoard", () => {
  it("affiche les 6 colonnes du pipeline et filtre les opportunités par recherche", () => {
    render(<KanbanBoard initialDeals={DEALS} companies={COMPANIES} />);

    expect(screen.getByRole("heading", { name: "Nouveau" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Gagné" })).toBeInTheDocument();
    expect(screen.getByText("Déploiement CRM National")).toBeInTheDocument();
    expect(screen.getByText("Audit Commercial")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText("Filtrer par titre ou société...");
    fireEvent.change(searchInput, { target: { value: "Véloce" } });

    expect(screen.getByText("Déploiement CRM National")).toBeInTheDocument();
    expect(screen.queryByText("Audit Commercial")).not.toBeInTheDocument();
  });
});
