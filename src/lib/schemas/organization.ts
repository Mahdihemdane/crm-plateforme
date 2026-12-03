import { z } from "zod";

export const roleSchema = z.enum(["ADMIN", "MANAGER", "COMMERCIAL"]);
export const planTierSchema = z.enum(["STARTER", "PRO", "ENTREPRISE"]);

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").optional(),
  plan: planTierSchema.optional(),
});

export const inviteMemberSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères."),
  email: z.string().trim().email("Adresse e-mail invalide."),
  role: roleSchema.default("COMMERCIAL"),
});

export const updateMemberRoleSchema = z.object({
  userId: z.string().trim().min(1, "Identifiant utilisateur requis."),
  role: roleSchema,
});

export type Role = z.infer<typeof roleSchema>;
export type PlanTier = z.infer<typeof planTierSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;
