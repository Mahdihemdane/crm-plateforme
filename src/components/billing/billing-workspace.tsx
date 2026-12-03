"use client";

import { ArrowRightLeft, Plus, Trash2 } from "lucide-react";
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
import { calculateBillingTotals, type BillingLineInput } from "@/lib/billing-calc";
import type { CompanyDto, InvoiceDto, QuoteDto } from "@/lib/repository/types";
import { BILLING_STATUS_LABELS, type BillingStatus } from "@/lib/schemas/billing";
import { formatCurrency, formatDateFr } from "@/lib/utils";

export interface BillingWorkspaceProps {
  initialQuotes: QuoteDto[];
  initialInvoices: InvoiceDto[];
  companies: CompanyDto[];
  canManageInvoices?: boolean;
}

function getStatusTone(status: BillingStatus) {
  switch (status) {
    case "PAYE":
      return "success";
    case "ENVOYE":
      return "info";
    case "EN_RETARD":
      return "danger";
    default:
      return "default";
  }
}

export function BillingWorkspace({
  initialQuotes,
  initialInvoices,
  companies,
  canManageInvoices = true,
}: BillingWorkspaceProps) {
  const [quotes, setQuotes] = useState<QuoteDto[]>(initialQuotes);
  const [invoices, setInvoices] = useState<InvoiceDto[]>(initialInvoices);
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [validUntil, setValidUntil] = useState("2026-12-31");
  const [items, setItems] = useState<BillingLineInput[]>([
    { description: "Licence NexusCRM Pro (annuelle)", quantity: 1, unitPrice: 1200, vatRate: 20 },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const liveTotals = calculateBillingTotals(items);

  function addLine() {
    setItems((prev) => [
      ...prev,
      { description: "", quantity: 1, unitPrice: 0, vatRate: 20 },
    ]);
  }

  function removeLine(index: number) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  function updateLine<K extends keyof BillingLineInput>(
    index: number,
    field: K,
    value: BillingLineInput[K],
  ) {
    setItems((prev) =>
      prev.map((line, idx) => (idx === index ? { ...line, [field]: value } : line)),
    );
  }

  async function handleCreateQuote(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId, validUntil, items }),
      });
      const data = (await response.json()) as QuoteDto & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Impossible de créer le devis.");
        return;
      }
      setQuotes((prev) => [data, ...prev]);
      setItems([
        { description: "Prestation de conseil", quantity: 1, unitPrice: 850, vatRate: 20 },
      ]);
    } catch {
      setError("Erreur réseau lors de la création du devis.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConvertToInvoice(quoteId: string) {
    setError(null);
    const response = await fetch(`/api/quotes/${quoteId}`, { method: "POST" });
    const data = (await response.json()) as InvoiceDto & { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Conversion en facture impossible.");
      return;
    }
    setInvoices((prev) => (prev.some((i) => i.id === data.id) ? prev : [data, ...prev]));
    setQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, status: "PAYE" } : q)),
    );
  }

  async function handleInvoiceStatus(invoiceId: string, status: BillingStatus) {
    const response = await fetch(`/api/invoices/${invoiceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      const updated = (await response.json()) as InvoiceDto;
      setInvoices((prev) => prev.map((i) => (i.id === invoiceId ? updated : i)));
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Créer un nouveau devis</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateQuote} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">Société cliente</label>
                <Select
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  required
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">Valable jusqu&apos;au</label>
                <Input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              {items.map((line, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-12">
                  <Input
                    placeholder="Désignation de la prestation"
                    value={line.description}
                    onChange={(e) => updateLine(index, "description", e.target.value)}
                    required
                    className="sm:col-span-5"
                  />
                  <Input
                    type="number"
                    min={0.1}
                    step="0.5"
                    aria-label="Quantité"
                    value={line.quantity}
                    onChange={(e) => updateLine(index, "quantity", Number(e.target.value))}
                    required
                    className="sm:col-span-2"
                  />
                  <Input
                    type="number"
                    min={0}
                    step="10"
                    aria-label="Prix unitaire HT"
                    value={line.unitPrice}
                    onChange={(e) => updateLine(index, "unitPrice", Number(e.target.value))}
                    required
                    className="sm:col-span-2"
                  />
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    aria-label="TVA %"
                    value={line.vatRate}
                    onChange={(e) => updateLine(index, "vatRate", Number(e.target.value))}
                    required
                    className="sm:col-span-2"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeLine(index)}
                    disabled={items.length <= 1}
                    aria-label="Supprimer la ligne"
                    className="sm:col-span-1"
                  >
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center">
              <Button variant="outline" size="sm" onClick={addLine}>
                <Plus className="h-4 w-4" />
                Ajouter une ligne
              </Button>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <span>
                  Total HT : <strong>{formatCurrency(liveTotals.totalHt)}</strong>
                </span>
                <span>
                  TVA : <strong>{formatCurrency(liveTotals.totalVat)}</strong>
                </span>
                <span className="text-base text-indigo-600 dark:text-indigo-400">
                  Total TTC : <strong>{formatCurrency(liveTotals.totalTtc)}</strong>
                </span>
                <Button type="submit" disabled={submitting || !companyId}>
                  Enregistrer le devis
                </Button>
              </div>
            </div>
            {error && <p className="text-sm text-rose-500">{error}</p>}
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Devis ({quotes.length})</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-slate-200 dark:divide-slate-800">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{quote.number}</span>
                    <Badge tone={getStatusTone(quote.status)}>
                      {BILLING_STATUS_LABELS[quote.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {quote.companyName} • Échéance : {formatDateFr(quote.validUntil)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{formatCurrency(quote.totalTtc)}</span>
                  {canManageInvoices && quote.status !== "PAYE" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleConvertToInvoice(quote.id)}
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      Facturer
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Factures ({invoices.length})</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-slate-200 dark:divide-slate-800">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{invoice.number}</span>
                    <Badge tone={getStatusTone(invoice.status)}>
                      {BILLING_STATUS_LABELS[invoice.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {invoice.companyName} • Échéance : {formatDateFr(invoice.dueDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{formatCurrency(invoice.totalTtc)}</span>
                  {canManageInvoices && (
                    <Select
                      aria-label={`Statut facture ${invoice.number}`}
                      value={invoice.status}
                      onChange={(e) =>
                        handleInvoiceStatus(invoice.id, e.target.value as BillingStatus)
                      }
                      className="h-8 w-32 text-xs"
                    >
                      <option value="BROUILLON">Brouillon</option>
                      <option value="ENVOYE">Envoyé</option>
                      <option value="PAYE">Payé</option>
                      <option value="EN_RETARD">En retard</option>
                    </Select>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
