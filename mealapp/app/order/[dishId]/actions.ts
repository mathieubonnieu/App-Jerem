"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Input = {
  dishId: string;
  quantity: number;
  optionIds: string[];
  slotId: string;
  pickupName: string;
};

// Retourne { error } en cas de problème, sinon redirige vers la commande créée.
export async function placeOrder(input: Input): Promise<{ error: string } | void> {
  if (
    !UUID.test(input.dishId) ||
    !UUID.test(input.slotId) ||
    !Array.isArray(input.optionIds) ||
    !input.optionIds.every((id) => UUID.test(id))
  ) {
    return { error: "Commande invalide. Recommence depuis le menu." };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/login?next=/order/${input.dishId}`);

  const { data, error } = await supabase.rpc("create_order", {
    p_dish_id: input.dishId,
    p_quantity: Math.trunc(input.quantity),
    p_option_ids: input.optionIds,
    p_slot_id: input.slotId,
    p_pickup_name: String(input.pickupName ?? "").slice(0, 60),
  });

  if (error) {
    // P0001 = message écrit par nous dans la base : on peut l'afficher tel quel
    return {
      error: error.code === "P0001" ? error.message : "Impossible de créer la commande. Réessaie dans un instant.",
    };
  }

  redirect(`/orders/${data}`);
}
