"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

type Mode = "login" | "signup" | "magic";

const TABS: [Mode, string][] = [
  ["login", "Connexion"],
  ["signup", "Inscription"],
  ["magic", "Lien magique"],
];

export default function LoginForm({ next }: { next: string }) {
  const supabase = createClient();
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "info"; text: string } | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const callback = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  // Après connexion : le vendeur arrive dans son espace, le client sur le menu
  async function goAfterLogin() {
    let target = next;
    if (next === "/") {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const { data } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
        if (data?.role === "vendor") target = "/vendeur";
      }
    }
    // Rechargement complet voulu : le serveur relit la session fraîchement créée
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(target);
  }

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage({ type: "error", text: "E-mail ou mot de passe incorrect." });
      else return goAfterLogin();
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: callback(),
          data: { first_name: firstName.trim(), last_name: lastName.trim() },
        },
      });
      if (error) setMessage({ type: "error", text: error.message });
      else if (data.session) return goAfterLogin();
      else setMessage({ type: "info", text: "Compte créé. Ouvre l’e-mail qu’on vient de t’envoyer pour confirmer ton adresse." });
    } else {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: callback() },
      });
      if (error) setMessage({ type: "error", text: error.message });
      else setMessage({ type: "info", text: "Lien envoyé. Ouvre ta boîte mail et touche le lien." });
    }
    setLoading(false);
  }

  const input =
    "w-full rounded-xl border border-nori/20 bg-white px-4 py-3 text-base outline-none transition-shadow placeholder:text-nori/40 focus:border-umeboshi focus:ring-4 focus:ring-umeboshi/15";

  const submitLabel =
    mode === "login" ? "Se connecter" : mode === "signup" ? "Créer mon compte" : "Recevoir mon lien";

  return (
    <div>
      <div role="tablist" className="mb-5 grid grid-cols-3 gap-1 rounded-full bg-nori/5 p-1 text-[13px] font-semibold sm:text-sm">
        {TABS.map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setMessage(null);
            }}
            className={`rounded-full py-2 transition-colors ${
              mode === m ? "bg-nori text-white" : "text-nori/60 hover:text-nori"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === "signup" && (
          <div className="grid grid-cols-2 gap-3">
            <input className={input} placeholder="Prénom" required value={firstName}
              onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
            <input className={input} placeholder="Nom" required value={lastName}
              onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" />
          </div>
        )}
        <input className={input} type="email" placeholder="Adresse e-mail" required value={email}
          onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        {mode !== "magic" && (
          <input className={input} type="password" placeholder="Mot de passe (8 caractères min.)"
            required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"} />
        )}

        {message && (
          <p className={`rounded-2xl p-3 text-sm ${message.type === "error" ? "bg-umeboshi/10 text-umeboshi-dark" : "bg-edamame/40 text-nori"}`}>
            {message.text}
          </p>
        )}

        <Button disabled={loading} className="w-full">
          {loading ? "Un instant…" : submitLabel}
        </Button>
      </form>
    </div>
  );
}
