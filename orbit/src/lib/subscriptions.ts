import { supabase } from '@/lib/supabase';
import type { BillingCycle, Subscription, Tag } from '@/types/database';

export type SubscriptionWithTag = Subscription & {
  tag: Pick<Tag, 'id' | 'name' | 'color'> | null;
};

export type SubscriptionInput = {
  name: string;
  price: number;
  billing_cycle: BillingCycle;
  start_date: string;
  tag_id: string | null;
  website: string | null;
  is_trial: boolean;
  manage_url: string | null;
};

// « tag:tags(...) » ramène le tag lié par tag_id et le range dans une propriété nommée « tag ».
const SELECT_WITH_TAG = '*, tag:tags(id, name, color)';

const LOAD_ERROR = 'Impossible de charger tes abonnements.';
const SAVE_ERROR = 'Ça n’a pas marché, réessaie.';

export async function fetchSubscriptions(): Promise<SubscriptionWithTag[]> {
  const { data, error } = await supabase.from('subscriptions').select(SELECT_WITH_TAG);
  if (error) throw new Error(LOAD_ERROR);
  return data;
}

export async function fetchSubscription(id: string): Promise<SubscriptionWithTag | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select(SELECT_WITH_TAG)
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(LOAD_ERROR);
  return data;
}

// Les écrans ouverts (accueil, fiche) s'abonnent ici pour se recharger après chaque modification,
// y compris celles faites depuis le bouton « Annuler » d'un toast, sans passer par l'écran.
const listeners = new Set<() => void>();

export function onSubscriptionsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyChange() {
  listeners.forEach((listener) => listener());
}

export async function createSubscription(input: SubscriptionInput): Promise<Subscription> {
  const { data, error } = await supabase.from('subscriptions').insert(input).select().single();
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
  return data;
}

export async function updateSubscription(id: string, input: SubscriptionInput): Promise<void> {
  const { error } = await supabase.from('subscriptions').update(input).eq('id', id);
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
}

// pausedAt : date et heure du début de la pause, ou null pour reprendre.
// L'annulation d'une reprise redonne l'ancienne date, pour garder le compteur d'économies juste.
export async function setSubscriptionPaused(id: string, pausedAt: string | null): Promise<void> {
  const { error } = await supabase
    .from('subscriptions')
    .update({ is_paused: pausedAt !== null, paused_at: pausedAt })
    .eq('id', id);
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
}

export async function deleteSubscription(id: string): Promise<void> {
  const { error } = await supabase.from('subscriptions').delete().eq('id', id);
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
}

// « Charger les exemples » : plusieurs abonnements d'un coup.
export async function insertSubscriptions(rows: (SubscriptionInput & { is_paused: boolean; paused_at: string | null })[]): Promise<void> {
  const { error } = await supabase.from('subscriptions').insert(rows);
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
}

// « Vider la liste » : supprime ces abonnements ; les tags restent.
export async function deleteSubscriptions(ids: string[]): Promise<void> {
  const { error } = await supabase.from('subscriptions').delete().in('id', ids);
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
}

// « Annuler » après une suppression : on réinsère les lignes avec toutes leurs colonnes,
// identifiant et date de création compris, pour les recréer à l'identique.
export async function restoreSubscriptions(subs: Subscription[]): Promise<void> {
  const { error } = await supabase.from('subscriptions').insert(
    subs.map((sub) => ({
      id: sub.id,
      name: sub.name,
      price: sub.price,
      billing_cycle: sub.billing_cycle,
      start_date: sub.start_date,
      tag_id: sub.tag_id,
      website: sub.website,
      is_paused: sub.is_paused,
      paused_at: sub.paused_at,
      is_trial: sub.is_trial,
      manage_url: sub.manage_url,
      created_at: sub.created_at,
    })),
  );
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
}
