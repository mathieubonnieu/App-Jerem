import QRCode from "qrcode";
import { formatDay, hhmm } from "@/lib/dates";
import { formatPrice } from "@/lib/allergens";

export type TicketOrder = {
  qr_token: string;
  pickup_code: string;
  pickup_name: string | null;
  total_cents: number;
  service_date: string;
  start_time: string;
  items: { dish_name: string; quantity: number; options: string[] }[];
};

// Le QR ne contient que l'identifiant aléatoire de la commande (jamais le nom du client).
export default async function OrderTicket({ order }: { order: TicketOrder }) {
  const svg = await QRCode.toString(order.qr_token, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#0f2a1f", light: "#ffffff" },
  });

  return (
    <div className="overflow-hidden rounded-3xl bg-nori text-white">
      <div className="checker h-2" aria-hidden />
      <div className="p-5">
        <p className="text-sm text-white/60">Retrait</p>
        <p className="font-display text-2xl font-extrabold first-letter:uppercase">{formatDay(order.service_date)}</p>
        <p className="font-display text-xl font-bold text-edamame">à {hhmm(order.start_time)}</p>

        <div className="mt-5 rounded-2xl bg-white p-4 text-nori">
          <div
            className="mx-auto aspect-square w-full max-w-[220px] [&>svg]:h-full [&>svg]:w-full"
            role="img"
            aria-label="QR code de retrait"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <p className="mt-3 text-center text-xs text-nori/60">Si le scan ne marche pas, donne ce code :</p>
          <p className="text-center font-display text-4xl font-extrabold tracking-[0.25em]">{order.pickup_code}</p>
        </div>

        <div className="mt-5 space-y-1 border-t border-white/15 pt-4">
          {order.items.map((it, i) => (
            <div key={i}>
              <p className="font-semibold">{it.quantity} × {it.dish_name}</p>
              {it.options.length > 0 && <p className="text-sm text-white/70">{it.options.join(" · ")}</p>}
            </div>
          ))}
          <p className="pt-2 text-sm text-white/70">
            Au nom de <strong className="text-white">{order.pickup_name}</strong> · {formatPrice(order.total_cents)}
          </p>
        </div>
      </div>
    </div>
  );
}
