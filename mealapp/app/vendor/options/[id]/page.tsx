import { notFound } from "next/navigation";
import { requireVendor } from "@/lib/vendor";
import Notice from "@/components/ui/Notice";
import OptionForm from "../OptionForm";

export const dynamic = "force-dynamic";

export default async function EditOptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireVendor();

  const [{ data: option }, { data: dishes }] = await Promise.all([
    supabase
      .from("options")
      .select("id, kind, name, price_delta_cents, portion_multiplier, dish_id, allergens, is_active")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("dishes").select("id, name").order("name"),
  ]);
  if (!option) notFound();

  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-extrabold">Modifier « {option.name} »</h1>
      <Notice error={error} />
      <OptionForm option={option} dishes={dishes ?? []} />
    </div>
  );
}
