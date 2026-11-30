import type { NetworkState } from 'expo-network';

// Hors-ligne seulement si le téléphone l'affirme. Tant que l'état n'est pas connu
// (champs absents au tout premier rendu), on tente la requête.
export function isOffline(state: NetworkState): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}

export type LoadView = 'loading' | 'content' | 'offline' | 'error';

type LoadStatus = {
  // Les données ont été chargées au moins une fois.
  loaded: boolean;
  // Le dernier chargement a échoué.
  failed: boolean;
  offline: boolean;
};

// Ce qu'affiche un écran de données. Des données déjà chargées restent à l'écran même si
// un rechargement échoue : le bandeau signale seulement qu'elles peuvent dater.
// Sans données, le réseau décide entre « Pas de connexion » et l'erreur serveur.
export function loadView({ loaded, failed, offline }: LoadStatus): { view: LoadView; banner: boolean } {
  if (loaded) return { view: 'content', banner: offline };
  if (offline) return { view: 'offline', banner: false };
  if (failed) return { view: 'error', banner: false };
  return { view: 'loading', banner: false };
}
