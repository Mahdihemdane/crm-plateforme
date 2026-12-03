import { KanbanBoard } from "@/components/pipeline/kanban-board";
import { requireTenantContext } from "@/lib/auth/context";
import { hasPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";

export default async function PipelinePage() {
  const ctx = await requireTenantContext();
  const repo = getCrmRepository();
  const [deals, companies] = await Promise.all([
    repo.listDeals(ctx.organizationId),
    repo.listCompanies(ctx.organizationId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pipeline commercial</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Pilotez vos affaires en cours et faites avancer chaque opportunité jusqu&apos;à la signature.
        </p>
      </div>
      <KanbanBoard
        initialDeals={deals}
        companies={companies}
        canDelete={hasPermission(ctx.role, "deal:delete")}
      />
    </div>
  );
}
