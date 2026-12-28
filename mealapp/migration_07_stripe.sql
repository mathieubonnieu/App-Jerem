-- =====================================================================
-- Migration 07 : paiement Stripe
-- Fonctions réservées au SERVEUR de l'app (clé service_role). Un client
-- connecté ne peut PAS les appeler : il ne peut donc pas se déclarer « payé ».
-- À exécuter dans Supabase > SQL Editor (peut être relancée sans risque).
-- =====================================================================

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;

-- ---------------------------------------------------------------------
-- 1) Confirmer un paiement réussi.
--    Idempotente : appelée par le webhook ET au retour du client, le
--    deuxième appel ne fait rien. Renvoie :
--      paid            commande passée en « payée » (code de retrait émis)
--      already_paid    déjà traitée, rien à faire
--      refund_needed   argent encaissé mais plus de place (paiement tardif)
--                      ou commande annulée : il faut REMBOURSER
--      amount_mismatch montant payé différent du total : rien n'est validé
--      not_found       commande inconnue
-- ---------------------------------------------------------------------
create or replace function confirm_order_payment(
  p_order_id       uuid,
  p_payment_intent text,
  p_event_id       text,
  p_amount         integer
) returns text
language plpgsql security definer set search_path = public as $$
declare
  o            orders%rowtype;
  v_day        service_days%rowtype;
  v_slot       slots%rowtype;
  v_qty        integer;
  v_slot_taken integer;
  v_day_taken  integer;
begin
  select * into o from orders where id = p_order_id for update;
  if not found then
    return 'not_found';
  end if;

  if o.status in ('paid', 'picked_up', 'not_picked_up') then
    return 'already_paid';
  end if;

  if p_amount is not null and p_amount <> o.total_cents then
    return 'amount_mismatch';
  end if;

  -- Commande annulée ou déjà marquée « échouée » alors que l'argent est passé
  if o.status in ('cancelled', 'payment_failed') then
    insert into payments (order_id, amount_cents, status, stripe_payment_intent_id, stripe_event_id)
    values (o.id, o.total_cents, 'succeeded', p_payment_intent, p_event_id)
    on conflict do nothing;
    return 'refund_needed';
  end if;

  -- Paiement tardif (au-delà des 15 minutes de réservation) : les places ont pu être
  -- reprises par d'autres clients. On vérifie qu'il en reste.
  if o.created_at <= now() - interval '15 minutes' then
    select coalesce(sum(quantity), 0) into v_qty from order_items where order_id = o.id;
    select * into v_day  from service_days where id = o.service_day_id for update;
    select * into v_slot from slots        where id = o.slot_id        for update;

    select coalesce(sum(oi.quantity), 0) into v_slot_taken
    from orders x join order_items oi on oi.order_id = x.id
    where x.slot_id = o.slot_id and x.id <> o.id
      and (x.status in ('paid', 'picked_up', 'not_picked_up')
           or (x.status = 'pending_payment' and x.created_at > now() - interval '15 minutes'));

    select coalesce(sum(oi.quantity), 0) into v_day_taken
    from orders x join order_items oi on oi.order_id = x.id
    where x.service_day_id = o.service_day_id and x.id <> o.id
      and (x.status in ('paid', 'picked_up', 'not_picked_up')
           or (x.status = 'pending_payment' and x.created_at > now() - interval '15 minutes'));

    if v_slot_taken + v_qty > v_slot.capacity or v_day_taken + v_qty > v_day.max_meals then
      update orders set status = 'payment_failed' where id = o.id;
      insert into payments (order_id, amount_cents, status, stripe_payment_intent_id, stripe_event_id)
      values (o.id, o.total_cents, 'succeeded', p_payment_intent, p_event_id)
      on conflict do nothing;
      return 'refund_needed';
    end if;
  end if;

  update orders set status = 'paid' where id = o.id;
  insert into payments (order_id, amount_cents, status, stripe_payment_intent_id, stripe_event_id)
  values (o.id, o.total_cents, 'succeeded', p_payment_intent, p_event_id)
  on conflict do nothing;
  return 'paid';
end $$;

-- ---------------------------------------------------------------------
-- 2) Session de paiement expirée ou abandonnée : on libère les places.
-- ---------------------------------------------------------------------
create or replace function fail_order_payment(p_order_id uuid)
returns void
language sql security definer set search_path = public as $$
  update orders set status = 'payment_failed'
  where id = p_order_id and status = 'pending_payment';
$$;

-- ---------------------------------------------------------------------
-- 3) Noter qu'un paiement a été remboursé.
-- ---------------------------------------------------------------------
create or replace function mark_payment_refunded(p_payment_intent text, p_amount integer)
returns void
language sql security definer set search_path = public as $$
  update payments
  set status = case when p_amount >= amount_cents then 'refunded'::payment_status
                    else 'partially_refunded'::payment_status end,
      refunded_cents = p_amount
  where stripe_payment_intent_id = p_payment_intent;
$$;

-- Réservées au serveur de l'app
revoke execute on function confirm_order_payment(uuid, text, text, integer) from public, anon, authenticated;
revoke execute on function fail_order_payment(uuid)                         from public, anon, authenticated;
revoke execute on function mark_payment_refunded(text, integer)             from public, anon, authenticated;
grant  execute on function confirm_order_payment(uuid, text, text, integer) to service_role;
grant  execute on function fail_order_payment(uuid)                         to service_role;
grant  execute on function mark_payment_refunded(text, integer)             to service_role;
