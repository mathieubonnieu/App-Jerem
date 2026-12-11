import { requireVendor } from "@/lib/vendor";
import VendorNav from "./VendorNav";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireVendor();

  return (
    <div className="flex-1">
      {/* Bandeau sombre : on voit tout de suite qu'on est côté vendeur */}
      <div className="border-b border-neutral-800 bg-neutral-900 text-white">
        <div className="mx-auto max-w-3xl px-5 pt-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
            Espace vendeur
          </p>
          <p className="text-lg font-bold">Bonjour {profile?.first_name || "chef"} 👨‍🍳</p>
          <VendorNav />
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-5 py-6">{children}</div>
    </div>
  );
}
