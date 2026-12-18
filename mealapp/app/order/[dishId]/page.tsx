import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayParis } from "@/lib/dates";
import OrderWizard from "./OrderWizard";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ dishId: string }> }) {
  const { dishId } = await params;
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/login?next=/order/${dishId}`);

  if (!/^[0-9a-f-]{36}$/i.test(dishId)) notFound();

  const { data: dish } = await supabase
    .from("dishes")
    .select("id, name, description, base_price_cents, allergens")
    .eq("id", dishId)
    .eq("is_active", true)
    .maybeSingle();
  if (!dish) notFound();

  const [{ data: options }, { data: days }, { data: profile }] = await Promise.all([
    supabase
      .from("options")
      .select("id, kind, name, price_delta_cents, allergens")
      .eq("is_active", true)
      .or(`dish_id.is.null,dish_id.eq.${dishId}`)
      .order("sort_order")
      .order("price_delta_cents"),
    // Jours ouverts dont la clôture n'est pas passée
    supabase
      .from("day_availability")
      .select("service_day_id, service_date, remaining, cutoff_at")
      .eq("is_open", true)
      .gte("service_date", todayParis())
      .gt("cutoff_at", new Date().toISOString())
      .order("service_date")
      .limit(14),
    supabase.from("profiles").select("first_name, last_name").eq("id", auth.user.id).single(),
  ]);

  const dayIds = days?.map((d) => d.service_day_id) ?? [];
  const { data: slots } = dayIds.length
    ? await supabase
        .from("slot_availability")
        .select("slot_id, service_day_id, start_time, remaining")
        .in("service_day_id", dayIds)
        .order("start_time")
    : { data: [] };

  const defaultName = `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim();

  return (
    <OrderWizard
      dish={dish}
      options={options ?? []}
      days={days ?? []}
      slots={slots ?? []}
      defaultName={defaultName}
    />
  );
}
