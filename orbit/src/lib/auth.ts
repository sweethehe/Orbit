import AsyncStorage from '@react-native-async-storage/async-storage';
import { isAuthApiError, type AuthError } from '@supabase/supabase-js';

import { LOCK_KEY } from '@/lib/lock';
import { scheduleNotifications } from '@/lib/notifications';
import { supabase } from '@/lib/supabase';

// Une erreur à afficher, et le champ sous lequel l'afficher (« form » : sous le formulaire).
export type AuthFailure = { field: 'email' | 'password' | 'form'; message: string };

export const DELETE_ACCOUNT_ERROR = 'Ton compte n’a pas été supprimé. Vérifie ta connexion, puis réessaie.';
export const ACCOUNT_DELETED_NOTICE = 'Ton compte a été supprimé.';

// Message à montrer sur Connexion après une suppression : l'écran Profil disparaît avec la session,
// il ne peut pas l'afficher lui-même.
let signInNotice: string | null = null;

export function getSignInNotice(): string | null {
  return signInNotice;
}

export async function signIn(email: string, password: string): Promise<AuthFailure | null> {
  signInNotice = null;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? authFailure(error) : null;
}

export async function signUp(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<AuthFailure | null> {
  signInNotice = null;
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { first_name: input.firstName, last_name: input.lastName } },
  });
  if (error) return authFailure(error);
  // Sans session, Supabase attend encore la confirmation de l'e-mail.
  if (!data.session) return { field: 'form', message: 'Compte créé. Confirme ton e-mail avant de te connecter.' };
  return null;
}

export type Profile = { firstName: string; lastName: string; monthlyBudget: number | null };

// Prénom, nom et budget vivent dans les métadonnées du compte (user_metadata), pas dans une table.
// On envoie toujours les trois clés : la fiche reste complète quelle que soit la façon dont Supabase la fusionne.
export async function updateProfile(profile: Profile): Promise<void> {
  const { error } = await supabase.auth.updateUser({
    data: { first_name: profile.firstName, last_name: profile.lastName, monthly_budget: profile.monthlyBudget },
  });
  if (error) throw new Error('Ça n’a pas marché, réessaie.');
}

export async function signOut(): Promise<void> {
  // Le verrouillage est réglé par la personne connectée : la déconnexion le réinitialise (N2).
  await AsyncStorage.removeItem(LOCK_KEY);
  await supabase.auth.signOut();
}

// La suppression se fait côté serveur, dans l'Edge Function « delete-account » (supabase/functions/) :
// elle seule a la clé secrète. supabase-js y joint le jeton de la session ; l'app n'envoie aucun identifiant.
// Si l'appel échoue (réseau, serveur), on lève une erreur avant de toucher au téléphone : rien n'est supprimé.
export async function deleteAccount(): Promise<void> {
  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error) throw new Error(DELETE_ACCOUNT_ERROR);

  // Le compte n'existe plus : un échec du nettoyage local ne doit pas empêcher la déconnexion.
  await scheduleNotifications([]);
  await clearPreferences().catch(() => {});
  signInNotice = ACCOUNT_DELETED_NOTICE;
  // « local » : la session est déjà effacée côté serveur avec le compte, il reste à l'oublier ici.
  await supabase.auth.signOut({ scope: 'local' });
}

// Toutes les préférences d'Orbit gardées sur le téléphone commencent par « orbit. » (thème, rappels,
// verrouillage, aide au geste). La session Supabase, rangée à part, est effacée par signOut.
async function clearPreferences(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((key) => key.startsWith('orbit.')));
}

function authFailure(error: AuthError): AuthFailure {
  if (!isAuthApiError(error)) {
    return { field: 'form', message: 'Connexion impossible. Vérifie ta connexion internet, puis réessaie.' };
  }

  switch (error.code) {
    case 'invalid_credentials':
      return { field: 'password', message: 'E-mail ou mot de passe incorrect.' };
    case 'email_not_confirmed':
      return { field: 'email', message: 'Confirme ton e-mail avant de te connecter.' };
    case 'user_already_exists':
    case 'email_exists':
      return { field: 'email', message: 'Un compte existe déjà avec cet e-mail.' };
    case 'weak_password':
      return { field: 'password', message: 'Mot de passe trop faible. Choisis-en un plus long.' };
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return { field: 'form', message: 'Trop de tentatives. Réessaie dans quelques minutes.' };
    default:
      return { field: 'form', message: 'Ça n’a pas marché, réessaie.' };
  }
}
