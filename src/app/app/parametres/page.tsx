import { TeamManagement } from "@/components/settings/team-management";
import { requireTenantContext } from "@/lib/auth/context";
import { hasPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";

export default async function ParametresPage() {
  const ctx = await requireTenantContext();
  const repo = getCrmRepository();
  const [organization, members] = await Promise.all([
    repo.getOrganization(ctx.organizationId),
    repo.listMembers(ctx.organizationId),
  ]);

  if (!organization) {
    return <p className="text-sm text-rose-500">Organisation introuvable.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Paramètres &amp; Équipe</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Gérez votre offre SaaS, vos collaborateurs et les permissions RBAC.
        </p>
      </div>
      <TeamManagement
        initialOrganization={organization}
        initialMembers={members}
        canManageOrg={hasPermission(ctx.role, "org:manage")}
        canManageMembers={hasPermission(ctx.role, "members:manage")}
      />
    </div>
  );
}
