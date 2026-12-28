"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/lib/ui";
import { formatDay, formatTime } from "@/lib/dates";
import type { RedeemItem, RedeemResult } from "@/lib/redeem";

const READER_ID = "qr-reader";

type Props = { redeem: (code: string) => Promise<RedeemResult> };

export default function Scanner({ redeem }: Props) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handled = useRef(false);
  const lastMode = useRef<"camera" | "code">("code");

  const [phase, setPhase] = useState<"idle" | "starting" | "scanning">("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [result, setResult] = useState<RedeemResult | null>(null);
  const [code, setCode] = useState("");
  const [pending, startTransition] = useTransition();

  async function stopCamera() {
    const s = scannerRef.current;
    scannerRef.current = null;
    if (!s) return;
    try {
      if (s.isScanning) await s.stop();
      s.clear();
    } catch {
      /* déjà arrêtée */
    }
  }

  // Coupe la caméra quand on quitte la page
  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  function validate(raw: string) {
    startTransition(async () => {
      const r = await redeem(raw);
      setResult(r);
      try {
        navigator.vibrate?.(r.result === "valid" ? 80 : [60, 60, 60]);
      } catch {
        /* non supporté */
      }
    });
  }

  async function startCamera() {
    setCameraError(null);
    if (!window.isSecureContext) {
      setCameraError(
        "La caméra n’est autorisée que sur une adresse en https (ou localhost). Ouvre le site depuis son adresse déployée, ou tape le code à la main.",
      );
      return;
    }
    setPhase("starting");
    handled.current = false;
    lastMode.current = "camera";
    try {
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(READER_ID, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: (w, h) => {
            const side = Math.floor(Math.min(w, h) * 0.75);
            return { width: side, height: side };
          },
        },
        async (text) => {
          if (handled.current) return; // un QR est lu plusieurs fois par seconde : on n'en traite qu'un
          handled.current = true;
          await stopCamera();
          setPhase("idle");
          validate(text);
        },
        () => {
          /* image sans QR : normal, on ignore */
        },
      );
      setPhase("scanning");
    } catch (e) {
      await stopCamera();
      setPhase("idle");
      const msg = String((e as { name?: string; message?: string })?.name ?? e);
      setCameraError(
        /NotAllowed|Permission/i.test(msg)
          ? "L’accès à la caméra est refusé. Autorise-le dans les réglages du navigateur, puis réessaie."
          : /NotFound|Devices/i.test(msg)
            ? "Aucune caméra trouvée sur cet appareil. Tape le code à la main."
            : "Impossible de démarrer la caméra. Sur iPhone, ouvre le site dans Safari (pas depuis l’écran d’accueil). Tu peux aussi taper le code.",
      );
    }
  }

  function next() {
    setResult(null);
    setCode("");
    if (lastMode.current === "camera") void startCamera();
  }

  if (result) return <ResultCard result={result} onNext={next} />;

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl bg-nori p-3">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-black/40">
          <div id={READER_ID} className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />
          {phase !== "scanning" && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center text-white">
              <div>
                <p className="font-display text-xl font-bold">{phase === "starting" ? "Démarrage…" : "Caméra éteinte"}</p>
                <p className="mt-1 text-sm text-white/60">Place le QR code du client dans le cadre.</p>
              </div>
            </div>
          )}
        </div>
        <div className="mt-3">
          {phase === "scanning" ? (
            <Button variant="outline" className="w-full border-white/30 text-white" onClick={async () => { await stopCamera(); setPhase("idle"); }}>
              Arrêter la caméra
            </Button>
          ) : (
            <Button className="w-full" onClick={startCamera} disabled={phase === "starting" || pending}>
              {phase === "starting" ? "Démarrage…" : "Activer la caméra"}
            </Button>
          )}
        </div>
        {cameraError && (
          <p role="alert" className="mt-3 rounded-2xl bg-umeboshi/20 p-3 text-sm text-white">{cameraError}</p>
        )}
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-nori/10">
        <h2 className="font-display text-xl font-extrabold">Ou saisis le code</h2>
        <form
          className="mt-3 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            lastMode.current = "code";
            if (code.trim()) validate(code);
          }}
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            inputMode="text"
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            maxLength={40}
            placeholder="K7M2QX"
            aria-label="Code de retrait"
            className={`${inputClass} text-center font-display text-3xl font-extrabold uppercase tracking-[0.25em] placeholder:tracking-[0.25em]`}
          />
          <Button variant="dark" className="w-full" disabled={pending || !code.trim()}>
            {pending ? "Vérification…" : "Valider le code"}
          </Button>
        </form>
      </section>
    </div>
  );
}

/* ---------- Résultat ---------- */
const STYLES = {
  ok: "bg-edamame text-nori",
  warn: "bg-sesame text-nori",
  bad: "bg-umeboshi text-white",
};

function ResultCard({ result, onNext }: { result: RedeemResult; onNext: () => void }) {
  let tone: keyof typeof STYLES = "bad";
  let icon = "✕";
  let title = "";
  let detail = "";

  switch (result.result) {
    case "valid":
      tone = "ok"; icon = "✓"; title = "Commande valide"; detail = "Remets les repas ci-dessous. Elle est marquée comme retirée.";
      break;
    case "already_picked_up":
      tone = "warn"; icon = "!"; title = "Déjà retirée"; detail = `Cette commande a été remise à ${formatTime(result.picked_up_at)}.`;
      break;
    case "wrong_day":
      tone = "warn"; icon = "!"; title = "Pas le bon jour";
      detail = `Cette commande est prévue le ${formatDay(result.service_date)} à ${result.slot}. Rien n’a été validé.`;
      break;
    case "not_paid":
      tone = "bad"; icon = "✕"; title = "Non payée"; detail = "Cette commande n’a pas été payée. Ne remets rien.";
      break;
    case "cancelled":
      tone = "bad"; icon = "✕"; title = "Commande annulée"; detail = "Cette commande a été annulée. Ne remets rien.";
      break;
    case "not_found":
      tone = "bad"; icon = "✕"; title = "Code inconnu"; detail = "Aucune commande ne correspond. Vérifie le code ou rescanne.";
      break;
    case "error":
      tone = "bad"; icon = "✕"; title = "Erreur"; detail = result.message;
      break;
  }

  const hasOrder = "name" in result;

  return (
    <div className="space-y-4" role="status" aria-live="assertive">
      <div className={`rounded-3xl p-6 ${STYLES[tone]}`}>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-black/10 font-display text-3xl font-extrabold">{icon}</span>
          <h2 className="font-display text-3xl font-extrabold leading-tight">{title}</h2>
        </div>
        <p className="mt-3 text-lg">{detail}</p>
      </div>

      {hasOrder && (
        <div className="rounded-3xl bg-white p-5 ring-1 ring-nori/10">
          <p className="text-sm text-nori/60">Au nom de</p>
          <p className="font-display text-3xl font-extrabold leading-tight">{result.name}</p>
          {result.account_name && result.account_name !== result.name && (
            <p className="text-sm text-nori/60">Compte : {result.account_name}</p>
          )}
          <p className="mt-1 text-nori/70">
            <span className="first-letter:uppercase">{formatDay(result.service_date)}</span> · {result.slot} · code {result.pickup_code}
          </p>
          <ul className="mt-4 space-y-2 border-t border-nori/10 pt-4">
            {result.items.map((it: RedeemItem, i: number) => (
              <li key={i}>
                <p className="text-lg font-bold">{it.quantity} × {it.dish}</p>
                {it.options.length > 0 && <p className="text-nori/70">{it.options.join(" · ")}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Button className="w-full" onClick={onNext}>Scanner la suivante</Button>
    </div>
  );
}
