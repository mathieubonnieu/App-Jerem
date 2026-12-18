"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Paiement de TEST : actif seulement si DEV_FAKE_PAYMENT=true dans .env.local
// ET si le réglage a été activé dans la base (voir migration 04). À retirer avec Stripe.
export async function fakePay(formData: FormData) {
  if (process.env.DEV_FAKE_PAYMENT !== "true") redirect("/orders");

  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("dev_pay_order", { p_order_id: id });

  revalidatePath("/orders", "layout");
  redirect(`/orders/${id}${error ? `?error=${encodeURIComponent(error.message)}` : ""}`);
}
