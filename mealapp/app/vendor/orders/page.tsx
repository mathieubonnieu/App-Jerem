import { requireVendor } from "@/lib/vendor";
import { todayParis } from "@/lib/dates";
import OrdersView, { type OrderRow } from "./OrdersView";

export const dynamic = "force-dynamic";

const SERVED = ["paid", "picked_up", "not_picked_up"];

export default async function VendorOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; past?: string; error?: string; ok?: string }>;
}) {
  const { date, past, error, ok } = await searchParams;
  const { supabase } = await requireVendor();
  const today = todayParis();

  // Par défaut : aujourd'hui et les jours à venir. Les jours passés restent accessibles via un lien.
  const showPast = past === "1" || (!!date && date < today);

  const { data: daysData } = showPast
    ? await supabase
        .from("service_days")
        .select("id, service_date")
        .lt("service_date", today)
        .order("service_date", { ascending: false })
        .limit(30)
    : await supabase
        .from("service_days")
        .select("id, service_date")
        .gte("service_date", today)
        .order("service_date")
        .limit(30);
  // Toujours du plus ancien au plus récent
  const days = showPast ? (daysData ?? []).slice().reverse() : (daysData ?? []);

  // Jour affiché : celui demandé, sinon aujourd'hui, sinon le prochain, sinon le dernier (jours passés)
  const selected =
    days.find((d) => d.service_date === date) ??
    days.find((d) => d.service_date === today) ??
    days.find((d) => d.service_date > today) ??
    days[days.length - 1];

  let orders: OrderRow[] = [];
  if (selected) {
    const { data } = await supabase
      .from("orders")
      .select(
        "id, status, pickup_name, pickup_code, total_cents, slots(start_time), profiles(first_name, last_name), order_items(dish_name, quantity, order_item_options(option_name))",
      )
      .eq("service_day_id", selected.id)
      .in("status", SERVED);
    orders = ((data ?? []) as unknown as OrderRow[]).sort((a, b) =>
      (a.slots.start_time + (a.pickup_name ?? "")).localeCompare(b.slots.start_time + (b.pickup_name ?? "")),
    );
  }

  return <OrdersView days={days} selected={selected} orders={orders} today={today} showPast={showPast} error={error} ok={ok} />;
}
