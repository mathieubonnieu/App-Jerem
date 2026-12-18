import { requireVendor } from "@/lib/vendor";
import VendorNav from "./VendorNav";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireVendor();

  return (
    <div className="flex-1">
      <div className="bg-nori text-white">
        <div className="mx-auto max-w-3xl px-5 pt-5">
          <p className="text-sm text-edamame">Espace vendeur</p>
          <p className="font-display text-3xl font-extrabold">
            Bonjour {profile?.first_name || "chef"} 👨‍🍳
          </p>
          <VendorNav />
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-5 py-8">{children}</div>
    </div>
  );
}
