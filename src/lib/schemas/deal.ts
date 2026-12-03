import { z } from "zod";

export const dealStageSchema = z.enum([
  "NOUVEAU",
  "QUALIFIE",
  "PROPOSITION",
  "NEGOCIATION",
  "GAGNE",
  "PERDU",
]);

export const DEAL_STAGES = dealStageSchema.options;

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  NOUVEAU: "Nouveau",
  QUALIFIE: "Qualifié",
  PROPOSITION: "Proposition",
  NEGOCIATION: "Négociation",
  GAGNE: "Gagné",
  PERDU: "Perdu",
};

export const createDealSchema = z.object({
  title: z.string().trim().min(2, "Le titre de l'opportunité est obligatoire."),
  amount: z.coerce.number().min(0, "Le montant ne peut pas être négatif."),
  stage: dealStageSchema.default("NOUVEAU"),
  probability: z.coerce
    .number()
    .int()
    .min(0, "La probabilité doit être comprise entre 0 et 100.")
    .max(100, "La probabilité doit être comprise entre 0 et 100.")
    .default(20),
  companyId: z.string().trim().optional(),
  contactId: z.string().trim().optional(),
  expectedClose: z.string().trim().optional(),
});

export const updateDealSchema = createDealSchema.partial();

export type DealStage = z.infer<typeof dealStageSchema>;
export type CreateDealInput = z.infer<typeof createDealSchema>;
export type UpdateDealInput = z.infer<typeof updateDealSchema>;
