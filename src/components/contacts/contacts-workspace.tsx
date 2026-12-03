"use client";

import { Building2, Plus, Trash2, UserPlus } from "lucide-react";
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
import type { CompanyDto, ContactDto } from "@/lib/repository/types";

export interface ContactsWorkspaceProps {
  initialCompanies: CompanyDto[];
  initialContacts: ContactDto[];
  canDelete?: boolean;
}

export function ContactsWorkspace({
  initialCompanies,
  initialContacts,
  canDelete = true,
}: ContactsWorkspaceProps) {
  const [companies, setCompanies] = useState<CompanyDto[]>(initialCompanies);
  const [contacts, setContacts] = useState<ContactDto[]>(initialContacts);
  const [search, setSearch] = useState("");

  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [city, setCity] = useState("");
  const [siret, setSiret] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [companyId, setCompanyId] = useState(initialCompanies[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);

  const q = search.trim().toLowerCase();
  const filteredCompanies = companies.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.city?.toLowerCase().includes(q) ?? false) ||
      (c.industry?.toLowerCase().includes(q) ?? false),
  );
  const filteredContacts = contacts.filter(
    (c) =>
      !q ||
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.companyName?.toLowerCase().includes(q) ?? false),
  );

  async function handleCreateCompany(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: companyName, industry, city, siret }),
    });
    const data = (await response.json()) as CompanyDto & { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Impossible de créer la société.");
      return;
    }
    setCompanies((prev) => [data, ...prev]);
    setCompanyName("");
    setIndustry("");
    setCity("");
    setSiret("");
  }

  async function handleCreateContact(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        jobTitle,
        companyId: companyId || undefined,
      }),
    });
    const data = (await response.json()) as ContactDto & { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Impossible de créer le contact.");
      return;
    }
    setContacts((prev) => [data, ...prev]);
    setFirstName("");
    setLastName("");
    setEmail("");
    setJobTitle("");
  }

  async function handleDeleteCompany(id: string) {
    const response = await fetch(`/api/companies/${id}`, { method: "DELETE" });
    if (response.ok) {
      setCompanies((prev) => prev.filter((c) => c.id !== id));
    }
  }

  async function handleDeleteContact(id: string) {
    const response = await fetch(`/api/contacts/${id}`, { method: "DELETE" });
    if (response.ok) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <Input
        placeholder="Rechercher une société, une ville ou un contact..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md"
      />

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-indigo-500" />
              Sociétés ({filteredCompanies.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleCreateCompany} className="grid gap-2 sm:grid-cols-2">
              <Input
                placeholder="Raison sociale *"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
              <Input
                placeholder="Secteur d'activité"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
              />
              <Input
                placeholder="Ville"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  placeholder="SIRET (14 chiffres)"
                  value={siret}
                  onChange={(e) => setSiret(e.target.value)}
                />
                <Button type="submit" size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredCompanies.map((company) => (
                <div key={company.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">{company.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {[company.industry, company.city, company.siret ? `SIRET ${company.siret}` : null]
                        .filter(Boolean)
                        .join(" • ") || "Entreprise B2B"}
                    </p>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCompany(company.id)}
                      className="text-slate-400 hover:text-rose-500"
                      aria-label={`Supprimer ${company.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-emerald-500" />
              Contacts ({filteredContacts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleCreateContact} className="grid gap-2 sm:grid-cols-2">
              <Input
                placeholder="Prénom *"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <Input
                placeholder="Nom *"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
              <Input
                type="email"
                placeholder="E-mail *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                placeholder="Poste"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
              <Select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                className="sm:col-span-2"
              >
                <option value="">Aucune société rattachée</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Button type="submit" size="sm" className="sm:col-span-2">
                <Plus className="h-4 w-4" />
                Ajouter le contact
              </Button>
            </form>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredContacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">
                        {contact.firstName} {contact.lastName}
                      </p>
                      {contact.companyName && <Badge tone="info">{contact.companyName}</Badge>}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {contact.email} {contact.jobTitle ? `• ${contact.jobTitle}` : ""}
                    </p>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDeleteContact(contact.id)}
                      className="text-slate-400 hover:text-rose-500"
                      aria-label={`Supprimer ${contact.firstName} ${contact.lastName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
