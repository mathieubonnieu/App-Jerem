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
  return data as RedeemResult;
}
