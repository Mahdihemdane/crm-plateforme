import { z } from "zod";

export const taskTypeSchema = z.enum(["APPEL", "EMAIL", "REUNION", "RELANCE", "AUTRE"]);
export const taskStatusSchema = z.enum(["A_FAIRE", "EN_COURS", "TERMINE"]);

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  APPEL: "Appel",
  EMAIL: "E-mail",
  REUNION: "Réunion",
  RELANCE: "Relance",
  AUTRE: "Autre",
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  A_FAIRE: "À faire",
  EN_COURS: "En cours",
  TERMINE: "Terminé",
};

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Le titre de la tâche est obligatoire."),
  description: z.string().trim().optional(),
  type: taskTypeSchema.default("APPEL"),
  status: taskStatusSchema.default("A_FAIRE"),
  dueDate: z.string().trim().min(1, "La date d'échéance est obligatoire."),
  companyId: z.string().trim().optional(),
  contactId: z.string().trim().optional(),
  dealId: z.string().trim().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export type TaskType = z.infer<typeof taskTypeSchema>;
export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
