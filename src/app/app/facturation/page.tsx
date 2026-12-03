import { BillingWorkspace } from "@/components/billing/billing-workspace";
import { requireTenantContext } from "@/lib/auth/context";
import { hasPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";

export default async function FacturationPage() {
  const ctx = await requireTenantContext();
  const repo = getCrmRepository();
  const [quotes, invoices, companies] = await Promise.all([
    repo.listQuotes(ctx.organizationId),
    repo.listInvoices(ctx.organizationId),
    repo.listCompanies(ctx.organizationId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Devis &amp; Facturation</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Éditez vos devis avec calcul automatique de TVA et convertissez-les en factures en 1 clic.
        </p>
      </div>
      <BillingWorkspace
        initialQuotes={quotes}
        initialInvoices={invoices}
        companies={companies}
        canManageInvoices={hasPermission(ctx.role, "invoice:write")}
      />
    </div>
  );
}
