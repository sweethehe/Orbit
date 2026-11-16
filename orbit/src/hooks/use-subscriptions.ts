import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { fetchSubscriptions, onSubscriptionsChange, type SubscriptionWithTag } from '@/lib/subscriptions';
import { fetchTags } from '@/lib/tags';
import type { Tag } from '@/types/database';

// Charge abonnements et tags à chaque fois que l'écran redevient visible,
// pour refléter un ajout ou une modification faits sur un autre écran.
export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionWithTag[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [nextSubscriptions, nextTags] = await Promise.all([fetchSubscriptions(), fetchTags()]);
      setSubscriptions(nextSubscriptions);
      setTags(nextTags);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Recharge aussi après une modification faite ailleurs (un « Annuler » de toast, la fiche détail…).
  useEffect(() => onSubscriptionsChange(refresh), [refresh]);

  return { subscriptions, tags, isLoading, error, refresh };
}
