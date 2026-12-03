/**
 * Ligne brute fournie pour le calcul d'un devis ou d'une facture.
 */
export interface BillingLineInput {
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
}

/**
 * Ligne calculée avec montant HT, TVA et TTC arrondis au centime.
 */
export interface CalculatedBillingLine extends BillingLineInput {
  totalHt: number;
  totalVat: number;
  totalTtc: number;
}

/**
 * Totaux globaux d'un devis ou d'une facture.
 */
export interface BillingTotals {
  items: CalculatedBillingLine[];
  totalHt: number;
  totalVat: number;
  totalTtc: number;
}

/**
 * Arrondit un nombre à 2 décimales (centimes d'euro) en évitant les erreurs flottantes.
 */
export function roundCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calcule les montants HT, TVA et TTC pour une liste de lignes de facturation.
 */
export function calculateBillingTotals(items: readonly BillingLineInput[]): BillingTotals {
  const calculatedItems: CalculatedBillingLine[] = items.map((item) => {
    const totalHt = roundCents(item.quantity * item.unitPrice);
    const totalVat = roundCents(totalHt * (item.vatRate / 100));
    const totalTtc = roundCents(totalHt + totalVat);

    return {
      ...item,
      totalHt,
      totalVat,
      totalTtc,
    };
  });

  const totalHt = roundCents(calculatedItems.reduce((acc, line) => acc + line.totalHt, 0));
  const totalVat = roundCents(calculatedItems.reduce((acc, line) => acc + line.totalVat, 0));
  const totalTtc = roundCents(totalHt + totalVat);

  return {
    items: calculatedItems,
    totalHt,
    totalVat,
    totalTtc,
  };
}
