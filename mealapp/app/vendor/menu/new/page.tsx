import { requireVendor } from "@/lib/vendor";
import Notice from "@/components/ui/Notice";
import DishForm from "../DishForm";

export default async function NewDishPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await requireVendor();
  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-extrabold">Nouveau plat</h1>
      <Notice error={error} />
      <DishForm />
    </div>
  );
}
