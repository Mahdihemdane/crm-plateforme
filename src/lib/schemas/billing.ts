import { z } from "zod";

export const billingStatusSchema = z.enum(["BROUILLON", "ENVOYE", "PAYE", "EN_RETARD"]);

export const BILLING_STATUS_LABELS: Record<BillingStatus, string> = {
  BROUILLON: "Brouillon",
  ENVOYE: "Envoyé",
  PAYE: "Payé",
  EN_RETARD: "En retard",
};

export const quoteItemInputSchema = z.object({
  description: z.string().trim().min(2, "La description de la ligne est obligatoire."),
  quantity: z.coerce.number().positive("La quantité doit être supérieure à 0."),
  unitPrice: z.coerce.number().min(0, "Le prix unitaire ne peut pas être négatif."),
  vatRate: z.coerce
    .number()
    .min(0, "Le taux de TVA doit être positif.")
    .max(100, "Le taux de TVA ne peut pas dépasser 100 %.")
    .default(20),
});

export const createQuoteSchema = z.object({
  companyId: z.string().trim().min(1, "L'entreprise cliente est obligatoire."),
  contactId: z.string().trim().optional(),
  dealId: z.string().trim().optional(),
  validUntil: z.string().trim().min(1, "La date de validité est obligatoire."),
  notes: z.string().trim().optional(),
  items: z
    .array(quoteItemInputSchema)
    .min(1, "Le devis doit contenir au moins une ligne de facturation."),
});

export const updateBillingStatusSchema = z.object({
  status: billingStatusSchema,
});

export const createInvoiceFromQuoteSchema = z.object({
  quoteId: z.string().trim().min(1, "Identifiant de devis requis."),
  dueDate: z.string().trim().optional(),
});

export type BillingStatus = z.infer<typeof billingStatusSchema>;
export type QuoteItemInput = z.infer<typeof quoteItemInputSchema>;
export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;
export type UpdateBillingStatusInput = z.infer<typeof updateBillingStatusSchema>;
