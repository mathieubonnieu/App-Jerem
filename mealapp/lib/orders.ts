// Une commande « en attente de paiement » garde ses places 15 minutes, puis expire.
export const PENDING_MINUTES = 15;

export type OrderLike = { status: string; created_at: string };

export function isExpired(o: OrderLike) {
  return (
    o.status === "pending_payment" &&
    Date.now() - new Date(o.created_at).getTime() > PENDING_MINUTES * 60_000
  );
}

const LABELS: Record<string, { label: string; tone: string }> = {
  pending_payment: { label: "En attente de paiement", tone: "bg-sesame text-nori" },
  paid: { label: "Payée", tone: "bg-edamame text-nori" },
  picked_up: { label: "Retirée", tone: "bg-nori/10 text-nori/70" },
  cancelled: { label: "Annulée", tone: "bg-nori/10 text-nori/70" },
  not_picked_up: { label: "Non retirée", tone: "bg-nori/10 text-nori/70" },
  payment_failed: { label: "Paiement échoué", tone: "bg-umeboshi/10 text-umeboshi-dark" },
  expired: { label: "Expirée", tone: "bg-nori/10 text-nori/70" },
};

export function statusBadge(o: OrderLike) {
  return LABELS[isExpired(o) ? "expired" : o.status] ?? LABELS.cancelled;
}

export const OPTION_KIND_LABELS: Record<string, string> = {
  size: "Taille",
  sauce: "Sauce",
  extra: "Suppléments",
  drink: "Boisson",
  dessert: "Dessert",
};
