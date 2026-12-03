import { CheckSquare, Euro, FileText, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { requireTenantContext } from "@/lib/auth/context";
import { getCrmRepository } from "@/lib/repository";
import { DEAL_STAGE_LABELS } from "@/lib/schemas/deal";
import { TASK_STATUS_LABELS, TASK_TYPE_LABELS } from "@/lib/schemas/task";
import { formatCurrency, formatDateFr } from "@/lib/utils";

export default async function DashboardPage() {
  const ctx = await requireTenantContext();
  const repo = getCrmRepository();
  const metrics = await repo.getDashboardMetrics(ctx.organizationId);

  const maxStageAmount = Math.max(
    1,
    ...metrics.stageBreakdown.map((item) => item.amount),
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Vue synthétique de l&apos;activité commerciale pour{" "}
            <span className="font-medium text-slate-900 dark:text-slate-200">
              {ctx.organizationName}
            </span>
            .
          </p>
        </div>
        <Link
          href="/app/pipeline"
          className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Ouvrir le pipeline
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Pipeline actif
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.pipelineAmount)}</div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Taux de conversion : {metrics.conversionRate} %
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              CA encaissé (Factures)
            </CardTitle>
            <Euro className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.paidInvoicesAmount)}</div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Affaires gagnées : {formatCurrency(metrics.wonAmount)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Devis en attente
            </CardTitle>
            <FileText className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.pendingQuotesCount}</div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Montant TTC : {formatCurrency(metrics.pendingQuotesAmount)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Tâches ouvertes
            </CardTitle>
            <CheckSquare className="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.openTasksCount}</div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Appels, relances et réunions
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Répartition du pipeline par étape</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {metrics.stageBreakdown.map((item) => {
              const widthPercent = Math.round((item.amount / maxStageAmount) * 100);
              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {DEAL_STAGE_LABELS[item.stage]} ({item.count})
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Prochaines activités</CardTitle>
            <Link
              href="/app/taches"
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Tout voir
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.recentTasks.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Aucune tâche planifiée pour le moment.
              </p>
            ) : (
              metrics.recentTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {TASK_TYPE_LABELS[task.type]} • Échéance : {formatDateFr(task.dueDate)}
                    </p>
                  </div>
                  <Badge tone={task.status === "TERMINE" ? "success" : "warning"}>
                    {TASK_STATUS_LABELS[task.status]}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
