import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide."),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Le nom complet doit contenir au moins 2 caractères."),
  email: z.string().trim().email("Adresse e-mail invalide."),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères."),
  organizationName: z
    .string()
    .trim()
    .min(2, "Le nom de l'entreprise doit contenir au moins 2 caractères."),
});

export const switchOrgSchema = z.object({
  organizationId: z.string().trim().min(1, "Identifiant d'organisation requis."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type SwitchOrgInput = z.infer<typeof switchOrgSchema>;
