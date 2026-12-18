"use client";

import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ALLERGEN_LABELS, formatPrice } from "@/lib/allergens";
import { formatDay, formatCutoff, hhmm } from "@/lib/dates";
import { OPTION_KIND_LABELS } from "@/lib/orders";
import { inputClass } from "@/lib/ui";
import { placeOrder } from "./actions";

type Dish = { id: string; name: string; description: string; base_price_cents: number; allergens: string[] };
type Option = { id: string; kind: string; name: string; price_delta_cents: number; allergens: string[] };
type Day = { service_day_id: string; service_date: string; remaining: number; cutoff_at: string };
type Slot = { slot_id: string; service_day_id: string; start_time: string; remaining: number };

const STEPS = ["Formule", "Jour", "Créneau", "Récap"];
const SINGLE_KINDS = ["size", "sauce", "drink", "dessert"] as const;

export default function OrderWizard({
  dish,
  options,
  days,
  slots,
  defaultName,
}: {
  dish: Dish;
  options: Option[];
  days: Day[];
  slots: Slot[];
  defaultName: string;
}) {
  const [step, setStep] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [single, setSingle] = useState<Record<string, string | null>>({
    size: options.find((o) => o.kind === "size")?.id ?? null,
    sauce: null,
    drink: null,
    dessert: null,
  });
  const [extras, setExtras] = useState<string[]>([]);
  const [dayId, setDayId] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [pickupName, setPickupName] = useState(defaultName);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const byKind = (kind: string) => options.filter((o) => o.kind === kind);
  const optionIds = [...SINGLE_KINDS.map((k) => single[k]).filter(Boolean), ...extras] as string[];
  const chosenOptions = optionIds.map((id) => options.find((o) => o.id === id)!).filter(Boolean);
  const unitPrice = dish.base_price_cents + chosenOptions.reduce((s, o) => s + o.price_delta_cents, 0);
  const total = unitPrice * quantity;

  const day = days.find((d) => d.service_day_id === dayId) ?? null;
  const daySlots = slots.filter((s) => s.service_day_id === dayId);
  const slot = daySlots.find((s) => s.slot_id === slotId) ?? null;

  const dayOk = !!day && day.remaining >= quantity;
  const slotOk = !!slot && slot.remaining >= quantity;
  const canContinue = step === 0 ? true : step === 1 ? dayOk : step === 2 ? slotOk : false;

  function go(next: number) {
    setError(null);
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submit() {
    if (!slot) return;
    setError(null);
    startTransition(async () => {
      const res = await placeOrder({ dishId: dish.id, quantity, optionIds, slotId: slot.slot_id, pickupName });
      if (res?.error) setError(res.error);
    });
  }

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-40 pt-6">
      {/* Progression */}
      <div className="mb-6">
        <div className="mb-2 flex gap-1.5" aria-hidden>
          {STEPS.map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-umeboshi" : "bg-nori/10"}`} />
          ))}
        </div>
        <p className="text-sm font-medium text-nori/60">
          Étape {step + 1} sur {STEPS.length} · {STEPS[step]}
        </p>
      </div>

      {/* ÉTAPE 1 : formule */}
      {step === 0 && (
        <section className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold leading-tight">{dish.name}</h1>
            <p className="mt-1 text-nori/70">{dish.description}</p>
            {dish.allergens.length > 0 && (
              <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
                <span className="font-semibold">Contient :</span>
                {dish.allergens.map((a) => (
                  <span key={a} className="rounded-full bg-sesame px-2.5 py-0.5 text-xs font-bold">
                    {ALLERGEN_LABELS[a] ?? a}
                  </span>
                ))}
              </p>
            )}
          </div>

          {byKind("size").length > 0 && (
            <OptionGroup title="Taille">
              {byKind("size").map((o) => (
                <Choice key={o.id} selected={single.size === o.id} onClick={() => setSingle({ ...single, size: o.id })} option={o} />
              ))}
            </OptionGroup>
          )}

          {(["sauce", "drink", "dessert"] as const).map(
            (kind) =>
              byKind(kind).length > 0 && (
                <OptionGroup key={kind} title={OPTION_KIND_LABELS[kind]} optional>
                  <Choice
                    selected={single[kind] === null}
                    onClick={() => setSingle({ ...single, [kind]: null })}
                    option={{ id: "none", name: kind === "sauce" ? "Sauce du chef" : "Aucun", price_delta_cents: 0, allergens: [], kind }}
                    hidePrice
                  />
                  {byKind(kind).map((o) => (
                    <Choice key={o.id} selected={single[kind] === o.id} onClick={() => setSingle({ ...single, [kind]: o.id })} option={o} />
                  ))}
                </OptionGroup>
              ),
          )}

          {byKind("extra").length > 0 && (
            <OptionGroup title="Suppléments" optional>
              {byKind("extra").map((o) => (
                <Choice
                  key={o.id}
                  selected={extras.includes(o.id)}
                  multiple
                  onClick={() => setExtras(extras.includes(o.id) ? extras.filter((x) => x !== o.id) : [...extras, o.id])}
                  option={o}
                />
              ))}
            </OptionGroup>
          )}

          <OptionGroup title="Quantité">
            <div className="flex items-center gap-4">
              <button type="button" aria-label="Moins" disabled={quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
                className="grid h-12 w-12 place-items-center rounded-full border-2 border-nori/15 text-2xl font-bold transition-colors hover:border-nori disabled:opacity-30">−</button>
              <span className="w-8 text-center font-display text-3xl font-extrabold" aria-live="polite">{quantity}</span>
              <button type="button" aria-label="Plus" disabled={quantity >= 5}
                onClick={() => setQuantity(quantity + 1)}
                className="grid h-12 w-12 place-items-center rounded-full border-2 border-nori/15 text-2xl font-bold transition-colors hover:border-nori disabled:opacity-30">+</button>
              <span className="text-sm text-nori/60">repas (5 max.)</span>
            </div>
          </OptionGroup>
        </section>
      )}

      {/* ÉTAPE 2 : jour */}
      {step === 1 && (
        <section>
          <h1 className="mb-1 text-3xl font-extrabold leading-tight">Quel jour ?</h1>
          <p className="mb-5 text-nori/70">Choisis le jour où tu viens chercher {quantity > 1 ? "tes repas" : "ton repas"}.</p>
          {days.length === 0 && (
            <p className="rounded-3xl border-2 border-dashed border-nori/15 p-6 text-center text-nori/60">
              Aucun jour de retrait n’est ouvert pour le moment. Reviens bientôt !
            </p>
          )}
          <ul className="space-y-3">
            {days.map((d) => {
              const ok = d.remaining >= quantity;
              const selected = dayId === d.service_day_id;
              return (
                <li key={d.service_day_id}>
                  <button
                    type="button"
                    disabled={!ok}
                    onClick={() => { setDayId(d.service_day_id); setSlotId(null); }}
                    aria-pressed={selected}
                    className={`w-full rounded-3xl p-4 text-left ring-2 transition-all ${
                      selected ? "bg-nori text-white ring-nori" : ok ? "bg-white ring-nori/10 hover:ring-nori/40" : "bg-white/50 opacity-50 ring-nori/10"
                    }`}
                  >
                    <span className="block font-display text-xl font-bold first-letter:uppercase">{formatDay(d.service_date)}</span>
                    <span className={`mt-0.5 block text-sm ${selected ? "text-white/70" : "text-nori/60"}`}>
                      {d.remaining === 0
                        ? "Complet"
                        : !ok
                          ? `Plus que ${d.remaining} repas ce jour-là`
                          : `${d.remaining} repas restants · commande jusqu’au ${formatCutoff(d.cutoff_at)}`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ÉTAPE 3 : créneau */}
      {step === 2 && day && (
        <section>
          <h1 className="mb-1 text-3xl font-extrabold leading-tight">Quelle heure ?</h1>
          <p className="mb-5 text-nori/70">
            <span className="first-letter:uppercase">{formatDay(day.service_date)}</span> · créneaux de 15 minutes.
          </p>
          <ul className="grid grid-cols-3 gap-2.5">
            {daySlots.map((s) => {
              const ok = s.remaining >= quantity;
              const selected = slotId === s.slot_id;
              return (
                <li key={s.slot_id}>
                  <button
                    type="button"
                    disabled={!ok}
                    onClick={() => setSlotId(s.slot_id)}
                    aria-pressed={selected}
                    className={`w-full rounded-2xl px-2 py-3 text-center ring-2 transition-all ${
                      selected ? "bg-umeboshi text-white ring-umeboshi" : ok ? "bg-white ring-nori/10 hover:ring-nori/40" : "bg-nori/5 text-nori/35 line-through ring-transparent"
                    }`}
                  >
                    <span className="block font-display text-xl font-bold">{hhmm(s.start_time)}</span>
                    <span className={`block text-xs ${selected ? "text-white/80" : "text-nori/50"}`}>
                      {!ok ? "complet" : s.remaining <= 3 ? `${s.remaining} place${s.remaining > 1 ? "s" : ""}` : "libre"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ÉTAPE 4 : récapitulatif */}
      {step === 3 && day && slot && (
        <section className="space-y-5">
          <h1 className="text-3xl font-extrabold leading-tight">Ton récap</h1>

          <div className="overflow-hidden rounded-3xl bg-nori text-white">
            <div className="checker h-2" aria-hidden />
            <div className="space-y-3 p-5">
              <div>
                <p className="text-sm text-white/60">Retrait</p>
                <p className="font-display text-2xl font-extrabold first-letter:uppercase">{formatDay(day.service_date)}</p>
                <p className="font-display text-xl font-bold text-edamame">à {hhmm(slot.start_time)}</p>
              </div>
              <div className="border-t border-white/15 pt-3">
                <p className="font-semibold">{quantity} × {dish.name}</p>
                {chosenOptions.length > 0 && (
                  <p className="text-sm text-white/70">{chosenOptions.map((o) => o.name).join(" · ")}</p>
                )}
              </div>
              <div className="flex items-end justify-between border-t border-white/15 pt-3">
                <span className="text-white/70">Total</span>
                <span className="font-display text-3xl font-extrabold">{formatPrice(total)}</span>
              </div>
            </div>
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-nori/80">Nom pour le retrait</span>
            <input className={inputClass} value={pickupName} maxLength={60}
              onChange={(e) => setPickupName(e.target.value)} placeholder="Ton nom" autoComplete="name" />
            <span className="mt-1 block text-sm text-nori/60">
              Le vendeur appellera ce nom. Change-le si tu commandes pour quelqu’un d’autre.
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-2xl bg-umeboshi/10 p-3 text-sm font-medium text-umeboshi-dark">{error}</p>
          )}
        </section>
      )}

      {/* Barre du bas : total + navigation */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-nori/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3">
          {step > 0 ? (
            <Button variant="outline" onClick={() => go(step - 1)} disabled={pending} aria-label="Retour">←</Button>
          ) : (
            <ButtonLink href="/" variant="outline" aria-label="Retour au menu">←</ButtonLink>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs text-nori/60">Total</p>
            <p className="font-display text-2xl font-extrabold leading-none">{formatPrice(total)}</p>
          </div>
          {step < 3 ? (
            <Button onClick={() => go(step + 1)} disabled={!canContinue}>Continuer</Button>
          ) : (
            <Button onClick={submit} disabled={pending}>{pending ? "Un instant…" : "Valider"}</Button>
          )}
        </div>
      </div>
    </main>
  );
}

function OptionGroup({ title, optional, children }: { title: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 flex items-baseline gap-2 text-lg font-bold">
        {title}
        {optional && <span className="text-sm font-normal text-nori/50">facultatif</span>}
      </legend>
      <div className="flex flex-col gap-2">{children}</div>
    </fieldset>
  );
}

function Choice({
  option,
  selected,
  onClick,
  multiple,
  hidePrice,
}: {
  option: Option;
  selected: boolean;
  onClick: () => void;
  multiple?: boolean;
  hidePrice?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      role={multiple ? "checkbox" : "radio"}
      aria-checked={selected}
      className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left ring-2 transition-all ${
        selected ? "bg-edamame/40 ring-nori" : "bg-white ring-nori/10 hover:ring-nori/40"
      }`}
    >
      <span className="flex items-center gap-3">
        <span className={`grid h-5 w-5 shrink-0 place-items-center border-2 text-[11px] font-bold ${multiple ? "rounded-md" : "rounded-full"} ${selected ? "border-nori bg-nori text-white" : "border-nori/30"}`}>
          {selected && "✓"}
        </span>
        <span>
          <span className="block font-semibold">{option.name}</span>
          {option.allergens.length > 0 && (
            <span className="block text-xs text-nori/60">
              Contient : {option.allergens.map((a) => ALLERGEN_LABELS[a] ?? a).join(", ")}
            </span>
          )}
        </span>
      </span>
      {!hidePrice && (
        <span className="whitespace-nowrap text-sm font-bold">
          {option.price_delta_cents === 0 ? "inclus" : `+ ${formatPrice(option.price_delta_cents)}`}
        </span>
      )}
    </button>
  );
}
