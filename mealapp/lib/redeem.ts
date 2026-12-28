// Réponse de la fonction SQL redeem_order (voir migration 06)
export type RedeemItem = { dish: string; quantity: number; options: string[] };

type Details = {
  name: string;
  account_name: string | null;
  service_date: string;
  slot: string;
  pickup_code: string;
  items: RedeemItem[];
};

export type RedeemResult =
  | ({ result: "valid" } & Details)
  | ({ result: "already_picked_up"; picked_up_at: string } & Details)
  | ({ result: "wrong_day" } & Details)
  | ({ result: "not_paid" } & Details)
  | ({ result: "cancelled" } & Details)
  | { result: "not_found" }
  | { result: "error"; message: string };
