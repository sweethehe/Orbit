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
};

// « tag:tags(...) » ramène le tag lié par tag_id et le range dans une propriété nommée « tag ».
const SELECT_WITH_TAG = '*, tag:tags(id, name, color)';

const LOAD_ERROR = 'Impossible de charger les abonnements. Vérifiez votre connexion et réessayez.';
const SAVE_ERROR = 'Impossible d’enregistrer l’abonnement. Vérifiez votre connexion et réessayez.';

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

export async function createSubscription(input: SubscriptionInput): Promise<void> {
  const { error } = await supabase.from('subscriptions').insert(input);
  if (error) throw new Error(SAVE_ERROR);
}

export async function updateSubscription(id: string, input: SubscriptionInput): Promise<void> {
  const { error } = await supabase.from('subscriptions').update(input).eq('id', id);
  if (error) throw new Error(SAVE_ERROR);
}

export async function setSubscriptionPaused(id: string, isPaused: boolean): Promise<void> {
  const { error } = await supabase.from('subscriptions').update({ is_paused: isPaused }).eq('id', id);
  if (error) throw new Error(SAVE_ERROR);
}

export async function deleteSubscription(id: string): Promise<void> {
  const { error } = await supabase.from('subscriptions').delete().eq('id', id);
  if (error) throw new Error('Impossible de supprimer l’abonnement. Vérifiez votre connexion et réessayez.');
}
