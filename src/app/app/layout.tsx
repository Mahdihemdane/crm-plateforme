import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getOptionalTenantContext } from "@/lib/auth/context";
import { getCrmRepository } from "@/lib/repository";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const ctx = await getOptionalTenantContext();
  if (!ctx) {
    redirect("/connexion");
  }

  const repo = getCrmRepository();
  const memberships = await repo.listUserMemberships(ctx.userId);

  return (
    <AppShell
      userName={ctx.userName}
      userEmail={ctx.userEmail}
      role={ctx.role}
      currentOrganizationId={ctx.organizationId}
      memberships={memberships}
    >
      {children}
    </AppShell>
  );
}
