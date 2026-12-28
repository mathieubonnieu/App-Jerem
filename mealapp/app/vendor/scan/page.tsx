import { requireVendor } from "@/lib/vendor";
import Scanner from "./Scanner";
import { redeemCode } from "./actions";

export const dynamic = "force-dynamic";

export default async function ScanPage() {
  await requireVendor();
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-extrabold">Valider un retrait</h1>
      <p className="mb-5 text-nori/70">
        Scanne le QR code du client, ou tape son code à 6 caractères. La commande est marquée comme retirée dès la validation.
      </p>
      <Scanner redeem={redeemCode} />
    </div>
  );
}
