"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireVendor } from "@/lib/vendor";

// Marquer une commande comme retirée sans scanner (même vérifications que le scan)
export async function markPickedUp(formData: FormData) {
  const { supabase } = await requireVendor();
  const code = String(formData.get("code") ?? "");
  const date = String(formData.get("date") ?? "");
  const base = `/vendor/orders${/^\d{4}-\d{2}-\d{2}$/.test(date) ? `?date=${date}&` : "?"}`;

  const { data, error } = await supabase.rpc("redeem_order", { p_code: code });
  if (error) redirect(`${base}error=${encodeURIComponent("Validation impossible. Réessaie.")}`);

  const result = (data as { result?: string } | null)?.result;
  const messages: Record<string, [string, string]> = {
    valid: ["ok", "Commande marquée comme retirée."],
    already_picked_up: ["error", "Cette commande a déjà été retirée."],
    wrong_day: ["error", "Ce n’est pas le jour de cette commande : rien n’a été validé."],
    not_paid: ["error", "Cette commande n’est pas payée."],
    cancelled: ["error", "Cette commande est annulée."],
    not_found: ["error", "Commande introuvable."],
  };
  const [kind, text] = messages[result ?? ""] ?? ["error", "Résultat inattendu."];

  revalidatePath("/vendor", "layout");
  redirect(`${base}${kind}=${encodeURIComponent(text)}`);
}
