import type { Subscription } from '@/types/database';

// localeCompare plutôt que normalize() : Hermes documente localeCompare sur iOS et Android,
// pas normalize. « base » ignore à la fois les majuscules et les accents (é = e = E).
export function nameMatches(name: string, query: string): boolean {
  const text = query.trim();
  if (!text) return true;
  for (let start = 0; start + text.length <= name.length; start++) {
    if (name.slice(start, start + text.length).localeCompare(text, 'fr', { sensitivity: 'base' }) === 0) return true;
  }
  return false;
}

// Le filtre par tag s'applique d'abord, puis la recherche ; l'ordre reçu est conservé.
export function filterSubscriptions<T extends Pick<Subscription, 'name' | 'tag_id'>>(
  subs: T[],
  tagId: string | null,
  query: string,
): T[] {
  return subs.filter((sub) => (!tagId || sub.tag_id === tagId) && nameMatches(sub.name, query));
}
