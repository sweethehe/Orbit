import { addDays, format, subDays, subMonths } from 'date-fns';

import type { TagColorId } from '@/constants/theme';
import type { SubscriptionInput } from '@/lib/subscriptions';

// Les 7 exemples du cahier des charges (F10) et leurs tags, repris de la maquette.
export const EXAMPLE_TAGS: { name: string; color: TagColorId }[] = [
  { name: 'Streaming', color: 'coral' },
  { name: 'Musique', color: 'plum' },
  { name: 'Internet & Tél.', color: 'indigo' },
  { name: 'Cloud', color: 'ocean' },
  { name: 'Sport', color: 'amber' },
];

type Example = {
  name: string;
  price: number;
  billing_cycle: SubscriptionInput['billing_cycle'];
  tag: string;
  website: string | null;
  manage_url: string | null;
  // Jours avant la prochaine échéance, pour montrer chaque rappel (« Aujourd'hui », « Demain »…).
  dueIn: number;
  trial?: boolean;
  // Jours écoulés depuis la mise en pause.
  pausedFor?: number;
};

const EXAMPLES: Example[] = [
  { name: 'Netflix', price: 13.49, billing_cycle: 'monthly', tag: 'Streaming', website: 'netflix.com', manage_url: 'https://www.netflix.com/account', dueIn: 1 },
  { name: 'Spotify', price: 11.12, billing_cycle: 'monthly', tag: 'Musique', website: 'spotify.com', manage_url: null, dueIn: 3 },
  { name: 'Box internet', price: 29.99, billing_cycle: 'monthly', tag: 'Internet & Tél.', website: null, manage_url: null, dueIn: 6 },
  { name: 'Forfait mobile', price: 9.99, billing_cycle: 'monthly', tag: 'Internet & Tél.', website: null, manage_url: null, dueIn: 15 },
  { name: 'iCloud+', price: 2.99, billing_cycle: 'monthly', tag: 'Cloud', website: 'icloud.com', manage_url: null, dueIn: 0 },
  { name: 'Salle de sport', price: 29.99, billing_cycle: 'monthly', tag: 'Sport', website: null, manage_url: null, dueIn: 21, pausedFor: 66 },
  { name: 'Disney+', price: 89.9, billing_cycle: 'yearly', tag: 'Streaming', website: 'disneyplus.com', manage_url: 'https://www.disneyplus.com/account', dueIn: 5, trial: true },
];

export type ExampleRow = SubscriptionInput & { is_paused: boolean; paused_at: string | null };

// Dates calculées à partir du jour même. Un abonnement normal a commencé il y a un an : il a un
// historique, ce qui donne des « économies depuis le début » à la salle de sport en pause.
// Pour l'essai, start_date est la fin de l'essai (règle du cahier).
export function buildExamples(today: Date, tagIdByName: Record<string, string>): ExampleRow[] {
  return EXAMPLES.map((example) => {
    const due = addDays(today, example.dueIn);
    const start = example.trial ? due : subMonths(due, 12);
    return {
      name: example.name,
      price: example.price,
      billing_cycle: example.billing_cycle,
      start_date: format(start, 'yyyy-MM-dd'),
      tag_id: tagIdByName[example.tag] ?? null,
      website: example.website,
      is_trial: Boolean(example.trial),
      manage_url: example.manage_url,
      is_paused: example.pausedFor !== undefined,
      paused_at: example.pausedFor !== undefined ? subDays(today, example.pausedFor).toISOString() : null,
    };
  });
}
