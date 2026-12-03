"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@/components/ui/primitives";
import type { CompanyDto, DealDto } from "@/lib/repository/types";
import { DEAL_STAGES, DEAL_STAGE_LABELS, type DealStage } from "@/lib/schemas/deal";
import { formatCurrency } from "@/lib/utils";

export interface KanbanBoardProps {
  initialDeals: DealDto[];
  companies: CompanyDto[];
  canDelete?: boolean;
}

export function KanbanBoard({ initialDeals, companies, canDelete = true }: KanbanBoardProps) {
  const [deals, setDeals] = useState<DealDto[]>(initialDeals);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("10000");
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [stage, setStage] = useState<DealStage>("NOUVEAU");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredDeals = deals.filter((deal) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      deal.title.toLowerCase().includes(q) ||
      (deal.companyName?.toLowerCase().includes(q) ?? false)
    );
  });

  async function handleCreateDeal(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          stage,
          companyId: companyId || undefined,
          probability: stage === "GAGNE" ? 100 : stage === "PERDU" ? 0 : 40,
        }),
      });
      const data = (await response.json()) as DealDto & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Impossible de créer l'opportunité.");
        return;
      }
      setDeals((prev) => [data, ...prev]);
      setTitle("");
    } catch {
      setError("Erreur réseau lors de la création.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStageChange(dealId: string, nextStage: DealStage) {
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, stage: nextStage } : d)),
    );
    const response = await fetch(`/api/deals/${dealId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: nextStage }),
    });
    if (response.ok) {
      const updated = (await response.json()) as DealDto;
      setDeals((prev) => prev.map((d) => (d.id === dealId ? updated : d)));
    }
  }

  async function handleDelete(dealId: string) {
    const response = await fetch(`/api/deals/${dealId}`, { method: "DELETE" });
    if (response.ok) {
      setDeals((prev) => prev.filter((d) => d.id !== dealId));
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Nouvelle opportunité commerciale</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateDeal} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              placeholder="Titre (ex : Déploiement CRM)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="lg:col-span-2"
            />
            <Input
              type="number"
              min={0}
              step="100"
              placeholder="Montant €"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Select value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
              <option value="">Sans société liée</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Select
                value={stage}
                onChange={(e) => setStage(e.target.value as DealStage)}
                aria-label="Étape initiale"
              >
                {DEAL_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {DEAL_STAGE_LABELS[st]}
                  </option>
                ))}
              </Select>
              <Button type="submit" disabled={submitting}>
                <Plus className="h-4 w-4" />
                Ajouter
              </Button>
            </div>
          </form>
          {error && <p className="mt-2 text-sm text-rose-500">{error}</p>}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Filtrer par titre ou société..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {filteredDeals.length} opportunité(s)
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        {DEAL_STAGES.map((colStage) => {
          const columnDeals = filteredDeals.filter((d) => d.stage === colStage);
          const columnTotal = columnDeals.reduce((sum, d) => sum + d.amount, 0);

          return (
            <div
              key={colStage}
              className="flex flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">{DEAL_STAGE_LABELS[colStage]}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(columnTotal)}
                  </p>
                </div>
                <Badge>{columnDeals.length}</Badge>
              </div>

              <div className="space-y-3">
                {columnDeals.map((deal) => (
                  <Card key={deal.id} className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium leading-snug">{deal.title}</p>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(deal.id)}
                          aria-label={`Supprimer ${deal.title}`}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    {deal.companyName && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {deal.companyName}
                      </p>
                    )}
                    <p className="mt-2 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {formatCurrency(deal.amount)}
                    </p>
                    <Select
                      aria-label={`Étape pour ${deal.title}`}
                      value={deal.stage}
                      onChange={(e) => handleStageChange(deal.id, e.target.value as DealStage)}
                      className="mt-2 h-8 text-xs"
                    >
                      {DEAL_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {DEAL_STAGE_LABELS[st]}
                        </option>
                      ))}
                    </Select>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
