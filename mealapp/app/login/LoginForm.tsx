"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "magic";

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

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage({ type: "error", text: "E-mail ou mot de passe incorrect." });
      else {
        window.location.assign(next);
      }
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
      else if (data.session) {
        window.location.assign(next);
      } else {
        setMessage({ type: "info", text: "Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse." });
      }
    } else {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: callback() },
      });
      if (error) setMessage({ type: "error", text: error.message });
      else setMessage({ type: "info", text: "Lien envoyé ! Ouvre ta boîte mail et clique dessus." });
    }
    setLoading(false);
  }

  const input =
    "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

  return (
    <div>
      <div className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-neutral-100 p-1 text-sm font-medium">
        {(
          [
            ["login", "Connexion"],
            ["signup", "Inscription"],
            ["magic", "Lien magique"],
          ] as [Mode, string][]
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setMessage(null);
            }}
            className={`rounded-lg py-2 ${mode === m ? "bg-white shadow-sm" : "text-neutral-500"}`}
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
          <p className={`rounded-lg p-3 text-sm ${message.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}>
            {message.text}
          </p>
        )}

        <button disabled={loading}
          className="w-full rounded-xl bg-orange-600 py-3 text-base font-semibold text-white active:bg-orange-700 disabled:opacity-60">
          {loading ? "Un instant…" : mode === "login" ? "Se connecter" : mode === "signup" ? "Créer mon compte" : "Recevoir le lien"}
        </button>
      </form>
    </div>
  );
}
