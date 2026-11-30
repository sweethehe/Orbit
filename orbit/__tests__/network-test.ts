import { NetworkStateType } from 'expo-network';

import { isOffline, loadView } from '@/lib/network';
import { ERROR_MESSAGE, failureMessage, OFFLINE_MESSAGE } from '@/lib/toast-messages';

describe('détection du hors-ligne', () => {
  it('est hors-ligne sans réseau (mode avion)', () => {
    expect(isOffline({ type: NetworkStateType.NONE, isConnected: false, isInternetReachable: false })).toBe(true);
  });

  it('est hors-ligne sur un Wi-Fi sans internet (Android le sait)', () => {
    expect(isOffline({ type: NetworkStateType.WIFI, isConnected: true, isInternetReachable: false })).toBe(true);
  });

  it('est en ligne en Wi-Fi ou en données mobiles', () => {
    expect(isOffline({ type: NetworkStateType.WIFI, isConnected: true, isInternetReachable: true })).toBe(false);
    expect(isOffline({ type: NetworkStateType.CELLULAR, isConnected: true, isInternetReachable: true })).toBe(false);
  });

  it('tente la requête tant que l’état du réseau n’est pas connu', () => {
    expect(isOffline({})).toBe(false);
  });
});

describe('état d’un écran de données', () => {
  it('affiche le chargement avant la première réponse', () => {
    expect(loadView({ loaded: false, failed: false, offline: false })).toEqual({ view: 'loading', banner: false });
  });

  it('affiche « Pas de connexion » sans données et sans réseau', () => {
    expect(loadView({ loaded: false, failed: true, offline: true })).toEqual({ view: 'offline', banner: false });
    // Le réseau coupe pendant le premier chargement : inutile d'attendre la fin des nouvelles tentatives.
    expect(loadView({ loaded: false, failed: false, offline: true })).toEqual({ view: 'offline', banner: false });
  });

  it('affiche l’erreur serveur quand le chargement échoue avec du réseau', () => {
    expect(loadView({ loaded: false, failed: true, offline: false })).toEqual({ view: 'error', banner: false });
  });

  it('garde les données affichées et montre le bandeau quand le réseau coupe', () => {
    expect(loadView({ loaded: true, failed: true, offline: true })).toEqual({ view: 'content', banner: true });
    expect(loadView({ loaded: true, failed: false, offline: true })).toEqual({ view: 'content', banner: true });
  });

  it('retire le bandeau quand le réseau revient', () => {
    expect(loadView({ loaded: true, failed: false, offline: false })).toEqual({ view: 'content', banner: false });
  });
});

describe('toast d’échec', () => {
  it('dit qu’il n’y a pas de connexion quand c’est le cas', () => {
    expect(failureMessage(true)).toBe(OFFLINE_MESSAGE);
    expect(OFFLINE_MESSAGE).toBe('Pas de connexion · Rien n’a été enregistré, réessaie une fois connecté.');
  });

  it('garde le message du cahier des charges avec du réseau', () => {
    expect(failureMessage(false)).toBe(ERROR_MESSAGE);
    expect(ERROR_MESSAGE).toBe('Ça n’a pas marché, réessaie.');
  });
});
