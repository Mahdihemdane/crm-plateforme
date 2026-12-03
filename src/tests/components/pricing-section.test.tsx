import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PricingSection } from "@/components/marketing/pricing-section";

describe("PricingSection", () => {
  it("affiche les trois offres commerciales Starter, Pro et Entreprise", () => {
    render(<PricingSection />);

    expect(screen.getByText("Starter")).toBeInTheDocument();
    expect(screen.getByText("Pro")).toBeInTheDocument();
    expect(screen.getByText("Entreprise")).toBeInTheDocument();
    expect(screen.getByText("29 €")).toBeInTheDocument();
    expect(screen.getByText("79 €")).toBeInTheDocument();
    expect(screen.getByText("199 €")).toBeInTheDocument();
  });
});
