import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

export const createCompanySchema = z.object({
  name: z.string().trim().min(2, "La raison sociale est obligatoire."),
  industry: optionalText,
  website: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || val.length === 0 || /^https?:\/\/.+/.test(val),
      "L'URL du site doit commencer par http:// ou https://.",
    )
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  phone: optionalText,
  city: optionalText,
  siret: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || val.length === 0 || /^\d{14}$/.test(val),
      "Le numéro SIRET doit contenir exactement 14 chiffres.",
    )
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const updateCompanySchema = createCompanySchema.partial();

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
