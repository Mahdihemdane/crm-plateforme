"use client";

import { Building2, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui/primitives";

export default function ConnexionPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@hexatech.fr");
  const [password, setPassword] = useState("DemoPassword2026!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Échec de la connexion.");
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Erreur réseau lors de la connexion.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoAccess() {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/demo", { method: "POST" });
      if (!response.ok) {
        setError("Impossible de démarrer la session de démonstration.");
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Erreur réseau lors de l'accès démo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <Link href="/" className="mb-8 flex items-center gap-2.5 font-bold text-slate-900 dark:text-white">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <Building2 className="h-5 w-5" />
        </span>
        <span className="text-xl">
          Nexus<span className="text-indigo-500">CRM</span>
        </span>
      </Link>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Connexion à votre espace</CardTitle>
          <CardDescription>
            Accédez à votre CRM B2B ou lancez l&apos;environnement de démonstration instantané.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Button
            variant="secondary"
            className="w-full border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
            onClick={handleDemoAccess}
            disabled={loading}
          >
            <Sparkles className="h-4 w-4" />
            Accès Démo 1-clic (HexaTech Solutions)
          </Button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            <span className="mx-3 shrink text-xs uppercase text-slate-400">ou par e-mail</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="email">
                E-mail professionnel
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="password">
                Mot de passe
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Se connecter
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Pas encore d&apos;espace société ?{" "}
            <Link href="/inscription" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
              Créer un compte
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
