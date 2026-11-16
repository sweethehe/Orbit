import { useSession } from '@/hooks/use-session';

// Prénom, nom et budget rangés dans les métadonnées du compte (doc 08b), avec l'e-mail et la date
// de création. La session se met à jour d'elle-même après un updateUser : tous les écrans suivent.
export function useProfile() {
  const { session } = useSession();
  const user = session?.user;
  const metadata = user?.user_metadata ?? {};
  const budget = Number(metadata.monthly_budget);
  return {
    firstName: String(metadata.first_name ?? ''),
    lastName: String(metadata.last_name ?? ''),
    email: user?.email ?? '',
    createdAt: user?.created_at ?? null,
    // Sans budget (clé absente, null ou 0), on renvoie null.
    budget: budget > 0 ? budget : null,
  };
}
