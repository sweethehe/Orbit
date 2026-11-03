import { isAuthApiError, type AuthError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

// Chaque fonction renvoie un message d'erreur à afficher, ou null si tout s'est bien passé.

export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? authErrorMessage(error) : null;
}

export async function signUp(email: string, password: string): Promise<string | null> {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return authErrorMessage(error);
  // Sans session, Supabase attend encore la confirmation de l'e-mail.
  if (!data.session) return 'Compte créé. Confirmez votre e-mail avant de vous connecter.';
  return null;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

function authErrorMessage(error: AuthError): string {
  if (!isAuthApiError(error)) return 'Connexion impossible. Vérifiez votre accès à internet.';

  switch (error.code) {
    case 'invalid_credentials':
      return 'E-mail ou mot de passe incorrect.';
    case 'email_not_confirmed':
      return 'Confirmez votre e-mail avant de vous connecter.';
    case 'user_already_exists':
    case 'email_exists':
      return 'Un compte existe déjà avec cet e-mail.';
    case 'weak_password':
      return 'Mot de passe trop faible. Choisissez-en un plus long.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Trop de tentatives. Réessayez dans quelques minutes.';
    default:
      return 'Une erreur est survenue. Réessayez.';
  }
}
