"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Select } from "@/components/ui/primitives";
import type { MembershipSummaryDto } from "@/lib/repository/types";

export interface OrgSwitcherProps {
  currentOrganizationId: string;
  memberships: MembershipSummaryDto[];
}

export function OrgSwitcher({ currentOrganizationId, memberships }: OrgSwitcherProps) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);

  async function handleSwitch(organizationId: string) {
    if (organizationId === currentOrganizationId) return;
    setSwitching(true);
    try {
      const response = await fetch("/api/auth/switch-org", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId }),
      });
      if (response.ok) {
        router.refresh();
      }
    } finally {
      setSwitching(false);
    }
  }

  return (
    <Select
      aria-label="Changer d'organisation"
      value={currentOrganizationId}
      disabled={switching}
      onChange={(e) => handleSwitch(e.target.value)}
      className="h-8 w-52 text-xs font-medium"
    >
      {memberships.map((m) => (
        <option key={m.organizationId} value={m.organizationId}>
          {m.organizationName} ({m.plan})
        </option>
      ))}
    </Select>
  );
}
