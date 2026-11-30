import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from 'expo-network';
import { useEffect, useRef, useState } from 'react';

import { isOffline } from '@/lib/network';

// Hors-ligne, on redemande l'état du réseau toutes les 3 secondes.
const RECHECK_MS = 3000;

export async function checkOffline(): Promise<boolean> {
  return isOffline(await getNetworkStateAsync());
}

// Suit le réseau et appelle onReconnect quand il revient après une coupure.
export function useOnReconnect(onReconnect: () => void): boolean {
  const [offline, setOffline] = useState(false);
  const wasOffline = useRef(offline);

  useEffect(() => {
    const update = (state: NetworkState) => setOffline(isOffline(state));
    getNetworkStateAsync().then(update);
    const subscription = addNetworkStateListener(update);
    return () => subscription.remove();
  }, []);

  // Sur le simulateur iOS, l'écouteur signale la coupure mais pas toujours le retour du réseau,
  // alors qu'une nouvelle question au téléphone répond juste : tant qu'on est hors-ligne, on la repose.
  useEffect(() => {
    if (!offline) return;
    const timer = setInterval(() => {
      checkOffline().then(setOffline);
    }, RECHECK_MS);
    return () => clearInterval(timer);
  }, [offline]);

  useEffect(() => {
    if (wasOffline.current && !offline) onReconnect();
    wasOffline.current = offline;
  }, [offline, onReconnect]);

  return offline;
}
