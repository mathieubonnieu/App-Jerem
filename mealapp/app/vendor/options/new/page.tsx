import { requireVendor } from "@/lib/vendor";
import Notice from "@/components/ui/Notice";
import OptionForm from "../OptionForm";

export default async function NewOptionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { supabase } = await requireVendor();
  const { data: dishes } = await supabase.from("dishes").select("id, name").order("name");

  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-extrabold">Nouvelle option</h1>
      <Notice error={error} />
      <OptionForm dishes={dishes ?? []} />
    </div>
  );
}
