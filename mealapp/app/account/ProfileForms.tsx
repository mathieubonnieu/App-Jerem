"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/lib/ui";

type Msg = { type: "ok" | "error"; text: string } | null;

type Props = {
  userId: string;
  email: string;
  pendingEmail: string | null;
  firstName: string;
  lastName: string;
};

export default function ProfileForms({ userId, email, pendingEmail, firstName, lastName }: Props) {
  return (
    <div className="space-y-5">
      <NameCard userId={userId} firstName={firstName} lastName={lastName} />
      <EmailCard email={email} pendingEmail={pendingEmail} />
      <PasswordCard email={email} />
    </div>
  );
}

/* ---------- Prénom et nom ---------- */
function NameCard({ userId, firstName, lastName }: { userId: string; firstName: string; lastName: string }) {
  const supabase = createClient();
  const router = useRouter();
  const [first, setFirst] = useState(firstName);
  const [last, setLast] = useState(lastName);
  const [msg, setMsg] = useState<Msg>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    const f = first.trim();
    const l = last.trim();
    if (!f || !l) return setMsg({ type: "error", text: "Le prénom et le nom sont obligatoires." });

    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .update({ first_name: f, last_name: l })
      .eq("id", userId)
      .select("id");
    setLoading(false);

    if (error || !data?.length) {
      return setMsg({ type: "error", text: "Impossible d’enregistrer. Réessaie dans un instant." });
    }
    setFirst(f);
    setLast(l);
    setMsg({ type: "ok", text: "Modifications enregistrées." });
    router.refresh(); // met à jour l'initiale dans l'en-tête
  }

  return (
    <Card title="Mes informations" hint="C’est le nom que le vendeur voit quand tu viens chercher ta commande.">
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prénom">
            <input className={inputClass} value={first} onChange={(e) => setFirst(e.target.value)}
              maxLength={60} autoComplete="given-name" required />
          </Field>
          <Field label="Nom">
            <input className={inputClass} value={last} onChange={(e) => setLast(e.target.value)}
              maxLength={60} autoComplete="family-name" required />
          </Field>
        </div>
        <Feedback msg={msg} />
        <Button disabled={loading} className="w-full sm:w-auto">{loading ? "Enregistrement…" : "Enregistrer"}</Button>
      </form>
    </Card>
  );
}

/* ---------- Adresse e-mail ---------- */
function EmailCard({ email, pendingEmail }: { email: string; pendingEmail: string | null }) {
  const supabase = createClient();
  const [newEmail, setNewEmail] = useState("");
  const [msg, setMsg] = useState<Msg>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    const next = newEmail.trim().toLowerCase();
    if (next === email.toLowerCase()) {
      return setMsg({ type: "error", text: "C’est déjà ton adresse actuelle." });
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser(
      { email: next },
      { emailRedirectTo: `${window.location.origin}/auth/callback?next=/account` },
    );
    setLoading(false);

    if (error) {
      const text =
        error.code === "email_exists"
          ? "Cette adresse est déjà utilisée par un autre compte."
          : error.code === "over_email_send_rate_limit" || /rate limit/i.test(error.message)
            ? "Trop d’e-mails envoyés récemment. Réessaie dans une heure."
            : error.message;
      return setMsg({ type: "error", text });
    }
    setNewEmail("");
    setMsg({
      type: "ok",
      text: "On t’a envoyé un lien de confirmation à ton ancienne et à ta nouvelle adresse. Ton adresse changera quand tu auras confirmé les deux.",
    });
  }

  return (
    <Card title="Adresse e-mail" hint={`Adresse actuelle : ${email}`}>
      {pendingEmail && (
        <p className="mb-3 rounded-2xl bg-sesame/60 p-3 text-sm font-medium">
          Changement en attente vers {pendingEmail}. Confirme-le depuis tes e-mails.
        </p>
      )}
      <form onSubmit={onSubmit} className="space-y-3">
        <Field label="Nouvelle adresse e-mail">
          <input className={inputClass} type="email" value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)} autoComplete="email" required />
        </Field>
        <Feedback msg={msg} />
        <Button disabled={loading} variant="dark" className="w-full sm:w-auto">
          {loading ? "Envoi…" : "Changer d’adresse"}
        </Button>
      </form>
    </Card>
  );
}

/* ---------- Mot de passe ---------- */
function PasswordCard({ email }: { email: string }) {
  const supabase = createClient();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<Msg>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    if (next.length < 8) return setMsg({ type: "error", text: "Le nouveau mot de passe doit faire 8 caractères minimum." });
    if (next !== confirm) return setMsg({ type: "error", text: "Les deux mots de passe ne sont pas identiques." });

    setLoading(true);
    // On vérifie l'ancien mot de passe avant d'accepter le changement
    const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: current });
    if (checkError) {
      setLoading(false);
      return setMsg({ type: "error", text: "Ton mot de passe actuel est incorrect." });
    }

    const { error } = await supabase.auth.updateUser({ password: next });
    setLoading(false);

    if (error) {
      return setMsg({
        type: "error",
        text: error.code === "same_password" ? "Choisis un mot de passe différent de l’actuel." : error.message,
      });
    }
    setCurrent("");
    setNext("");
    setConfirm("");
    setMsg({ type: "ok", text: "Mot de passe modifié." });
  }

  return (
    <Card title="Mot de passe">
      <form onSubmit={onSubmit} className="space-y-3">
        <Field label="Mot de passe actuel">
          <input className={inputClass} type="password" value={current}
            onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
        </Field>
        <Field label="Nouveau mot de passe">
          <input className={inputClass} type="password" value={next} minLength={8}
            onChange={(e) => setNext(e.target.value)} autoComplete="new-password" required />
        </Field>
        <Field label="Confirmer le nouveau mot de passe">
          <input className={inputClass} type="password" value={confirm} minLength={8}
            onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
        </Field>
        <Feedback msg={msg} />
        <Button disabled={loading} variant="dark" className="w-full sm:w-auto">
          {loading ? "Modification…" : "Changer de mot de passe"}
        </Button>
      </form>
    </Card>
  );
}

/* ---------- Petits composants ---------- */
function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-[0_1px_0_0_rgb(15_42_31/0.08)] ring-1 ring-nori/10">
      <h2 className="text-xl font-extrabold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-nori/60">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-nori/80">{label}</span>
      {children}
    </label>
  );
}

function Feedback({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return (
    <p
      role={msg.type === "error" ? "alert" : "status"}
      className={`rounded-2xl p-3 text-sm font-medium ${
        msg.type === "error" ? "bg-umeboshi/10 text-umeboshi-dark" : "bg-edamame/50 text-nori"
      }`}
    >
      {msg.text}
    </p>
  );
}
