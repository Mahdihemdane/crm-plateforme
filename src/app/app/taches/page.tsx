import { TasksBoard } from "@/components/tasks/tasks-board";
import { requireTenantContext } from "@/lib/auth/context";
import { getCrmRepository } from "@/lib/repository";

export default async function TachesPage() {
  const ctx = await requireTenantContext();
  const repo = getCrmRepository();
  const [tasks, companies] = await Promise.all([
    repo.listTasks(ctx.organizationId),
    repo.listCompanies(ctx.organizationId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tâches &amp; Activités</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Organisez le suivi client quotidien de votre équipe commerciale.
        </p>
      </div>
      <TasksBoard initialTasks={tasks} companies={companies} />
    </div>
  );
}
