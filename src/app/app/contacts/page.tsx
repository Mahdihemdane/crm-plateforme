import { ContactsWorkspace } from "@/components/contacts/contacts-workspace";
import { requireTenantContext } from "@/lib/auth/context";
import { hasPermission } from "@/lib/auth/rbac";
import { getCrmRepository } from "@/lib/repository";

export default async function ContactsPage() {
  const ctx = await requireTenantContext();
  const repo = getCrmRepository();
  const [companies, contacts] = await Promise.all([
    repo.listCompanies(ctx.organizationId),
    repo.listContacts(ctx.organizationId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Contacts &amp; Sociétés</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Gérez votre portefeuille B2B et vos interlocuteurs décisionnaires.
        </p>
      </div>
      <ContactsWorkspace
        initialCompanies={companies}
        initialContacts={contacts}
        canDelete={hasPermission(ctx.role, "contact:delete")}
      />
    </div>
  );
}
