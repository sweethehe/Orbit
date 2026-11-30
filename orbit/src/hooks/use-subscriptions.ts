import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { useOnReconnect } from '@/hooks/use-network';
import { loadView } from '@/lib/network';
import { fetchSubscriptions, onSubscriptionsChange, type SubscriptionWithTag } from '@/lib/subscriptions';
import { fetchTags } from '@/lib/tags';
import type { Tag } from '@/types/database';

// Charge abonnements et tags à chaque fois que l'écran redevient visible,
// pour refléter un ajout ou une modification faits sur un autre écran.
export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionWithTag[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Pas de vérification du réseau ici : loadView affiche « Pas de connexion » dès que useOnReconnect
  // le sait, sans attendre la fin des nouvelles tentatives de supabase-js. Une seconde vérification
  // pourrait contredire la première pendant que le réseau revient, et faire croire à une erreur serveur.
  const refresh = useCallback(async () => {
    try {
      const [nextSubscriptions, nextTags] = await Promise.all([fetchSubscriptions(), fetchTags()]);
      setSubscriptions(nextSubscriptions);
      setTags(nextTags);
      setLoaded(true);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Recharge aussi après une modification faite ailleurs (un « Annuler » de toast, la fiche détail…).
  useEffect(() => onSubscriptionsChange(refresh), [refresh]);

  const offline = useOnReconnect(refresh);
  const { view, banner } = loadView({ loaded, failed, offline });

  return { subscriptions, tags, view, offlineBanner: banner, refresh };
}
