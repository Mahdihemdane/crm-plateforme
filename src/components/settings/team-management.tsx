"use client";

import { ShieldCheck, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@/components/ui/primitives";
import { ROLE_LABELS } from "@/lib/auth/rbac";
import type { MemberDto, OrganizationDto } from "@/lib/repository/types";
import type { PlanTier, Role } from "@/lib/schemas/organization";

export interface TeamManagementProps {
  initialOrganization: OrganizationDto;
  initialMembers: MemberDto[];
  canManageOrg: boolean;
  canManageMembers: boolean;
}

export function TeamManagement({
  initialOrganization,
  initialMembers,
  canManageOrg,
  canManageMembers,
}: TeamManagementProps) {
  const [org, setOrg] = useState<OrganizationDto>(initialOrganization);
  const [members, setMembers] = useState<MemberDto[]>(initialMembers);
  const [orgName, setOrgName] = useState(initialOrganization.name);
  const [plan, setPlan] = useState<PlanTier>(initialOrganization.plan);

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("COMMERCIAL");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSaveOrg(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    const response = await fetch("/api/organization", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: orgName, plan }),
    });
    const data = (await response.json()) as OrganizationDto & { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Impossible de mettre à jour l'organisation.");
      return;
    }
    setOrg(data);
    setFeedback("Paramètres de l'organisation enregistrés.");
  }

  async function handleInvite(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    const response = await fetch("/api/organization/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: inviteName, email: inviteEmail, role: inviteRole }),
    });
    const data = (await response.json()) as MemberDto & { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Impossible d'ajouter ce collaborateur.");
      return;
    }
    setMembers((prev) => [...prev, data]);
    setInviteName("");
    setInviteEmail("");
    setFeedback(`Collaborateur ${data.name} ajouté à l'espace.`);
  }

  async function handleRoleChange(userId: string, role: Role) {
    const response = await fetch("/api/organization/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    if (response.ok) {
      const updated = (await response.json()) as MemberDto;
      setMembers((prev) => prev.map((m) => (m.userId === userId ? updated : m)));
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {feedback}
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-500" />
            Organisation &amp; Abonnement SaaS
          </CardTitle>
          <CardDescription>
            Identifiant locataire : <code className="text-xs">{org.slug}</code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveOrg} className="grid gap-4 sm:grid-cols-3">
            <Input
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              disabled={!canManageOrg}
              required
            />
            <Select
              value={plan}
              onChange={(e) => setPlan(e.target.value as PlanTier)}
              disabled={!canManageOrg}
            >
              <option value="STARTER">Starter (29 € / mois)</option>
              <option value="PRO">Pro (79 € / mois)</option>
              <option value="ENTREPRISE">Entreprise (199 € / mois)</option>
            </Select>
            <Button type="submit" disabled={!canManageOrg}>
              Mettre à jour
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-emerald-500" />
            Équipe &amp; Rôles RBAC ({members.length})
          </CardTitle>
          <CardDescription>
            Contrôlez les accès Administrateur, Manager et Commercial par société.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {canManageMembers && (
            <form onSubmit={handleInvite} className="grid gap-3 sm:grid-cols-4">
              <Input
                placeholder="Nom complet *"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                required
              />
              <Input
                type="email"
                placeholder="E-mail *"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
              <Select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as Role)}>
                <option value="COMMERCIAL">Commercial</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Administrateur</option>
              </Select>
              <Button type="submit">Inviter</Button>
            </form>
          )}

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">{member.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{member.email}</p>
                </div>
                {canManageMembers ? (
                  <Select
                    aria-label={`Rôle de ${member.name}`}
                    value={member.role}
                    onChange={(e) => handleRoleChange(member.userId, e.target.value as Role)}
                    className="h-8 w-40 text-xs"
                  >
                    <option value="COMMERCIAL">Commercial</option>
                    <option value="MANAGER">Manager</option>
                    <option value="ADMIN">Administrateur</option>
                  </Select>
                ) : (
                  <Badge tone="info">{ROLE_LABELS[member.role]}</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
