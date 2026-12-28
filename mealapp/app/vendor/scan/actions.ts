"use server";

import { requireVendor } from "@/lib/vendor";
import type { RedeemResult } from "@/lib/redeem";

// Valide un retrait. La fonction SQL fait tout le travail (vérifications + verrou).
export async function redeemCode(code: string): Promise<RedeemResult> {
  const { supabase } = await requireVendor();

  const clean = String(code ?? "").trim().slice(0, 64);
  if (!clean) return { result: "not_found" };

  const { data, error } = await supabase.rpc("redeem_order", { p_code: clean });
  if (error) {
    return {
      result: "error",
      message: error.message.includes("redeem_order")
        ? "La migration 06 n’est pas encore installée dans Supabase."
        : "Impossible de valider pour le moment. Réessaie.",
    };
  }

  // Garde-fou : si la fonction SQL n'est pas à jour (migration 06 non exécutée), elle ne renvoie ni le nom
  // de retrait ni le créneau. On le dit clairement plutôt que d'afficher « undefined ».
  const r = data as RedeemResult | null;
  const outdated =
    !r ||
    typeof r !== "object" ||
    !("result" in r) ||
    (r.result !== "not_found" && r.result !== "error" && (!("slot" in r) || !("name" in r)));
  if (outdated) {
    return {
      result: "error",
      message:
        "La base de données n’est pas à jour : exécute migration_06_scan.sql dans le SQL Editor de Supabase. (Si la commande était valide, elle a peut-être été marquée comme retirée : vérifie dans « Commandes ».)",
    };
  }
  return r;
}
