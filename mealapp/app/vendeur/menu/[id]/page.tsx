import { notFound } from "next/navigation";
import { requireVendor } from "@/lib/vendor";
import Notice from "@/components/ui/Notice";
import DishForm from "../DishForm";

export const dynamic = "force-dynamic";

export default async function EditDishPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const { supabase } = await requireVendor();

  const { data: dish } = await supabase
    .from("dishes")
    .select("id, name, description, base_price_cents, allergens, is_active")
    .eq("id", id)
    .maybeSingle();

  if (!dish) notFound();

  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-extrabold">Modifier « {dish.name} »</h1>
      <Notice error={error} />
      <DishForm dish={dish} />
    </div>
  );
}
