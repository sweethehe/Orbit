import { addMonths, addYears, getDate, isSameMonth, parseISO, startOfDay, startOfMonth } from 'date-fns';

import { monthlyCost, upcomingBillingDates } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';
import type { Subscription } from '@/types/database';

type StatSub = Pick<
  SubscriptionWithTag,
  'id' | 'name' | 'price' | 'billing_cycle' | 'start_date' | 'is_paused' | 'is_trial' | 'tag'
>;

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });

export type TagShare = {
  // null : les abonnements sans tag, regroupés sous « Sans tag ».
  tagId: string | null;
  label: string;
  colorId: string | null;
  cost: number;
  percent: number;
};

// Répartition du coût mensuel par tag, du plus gros au plus petit. Les pauses et les essais
// en cours coûtent 0 : ils ne comptent pas. En mode Année, les montants sont × 12, les % restent.
export function tagBreakdown(subs: StatSub[], today: Date = new Date()): TagShare[] {
  const groups = new Map<string | null, TagShare>();
  for (const sub of subs) {
    const cost = monthlyCost(sub, today);
    if (cost <= 0) continue;
    const key = sub.tag?.id ?? null;
    const group = groups.get(key) ?? {
      tagId: key,
      label: sub.tag?.name ?? 'Sans tag',
      colorId: sub.tag?.color ?? null,
      cost: 0,
      percent: 0,
    };
    group.cost += cost;
    groups.set(key, group);
  }
  const total = [...groups.values()].reduce((sum, group) => sum + group.cost, 0);
  return [...groups.values()]
    .map((group) => ({ ...group, cost: Math.round(group.cost * 100) / 100, percent: (group.cost / total) * 100 }))
    .sort((a, b) => b.cost - a.cost || a.label.localeCompare(b.label, 'fr'));
}

// L'abonnement actif au plus gros coût mensuel ; à égalité, le premier par nom.
export function mostExpensive<T extends StatSub>(subs: T[], today: Date = new Date()): { sub: T; cost: number } | null {
  const priced = subs
    .map((sub) => ({ sub, cost: monthlyCost(sub, today) }))
    .filter((entry) => entry.cost > 0)
    .sort((a, b) => b.cost - a.cost || byName(a.sub, b.sub));
  return priced[0] ?? null;
}

// Prélèvements du mois en cours, rangés par jour. Les pauses n'en ont pas.
export function monthBillings<T extends StatSub>(subs: T[], today: Date = new Date()): Map<number, T[]> {
  const days = new Map<number, T[]>();
  const firstDay = startOfMonth(today);
  for (const sub of subs) {
    if (sub.is_paused) continue;
    // La première échéance à partir du 1er du mois : si elle tombe ce mois-ci, c'est celle du mois.
    const [date] = upcomingBillingDates(sub, 1, firstDay);
    if (!isSameMonth(date, firstDay)) continue;
    const day = getDate(date);
    days.set(day, [...(days.get(day) ?? []), sub]);
  }
  return days;
}

// « Économisés depuis le début » : pour chaque pause, le nombre d'échéances tombées après la mise
// en pause, jusqu'à aujourd'hui inclus, multiplié par le prix. Les suppressions ne comptent pas,
// car on ne sait pas si le service a été résilié.
export function savingsSinceStart(
  subs: Pick<Subscription, 'price' | 'billing_cycle' | 'start_date' | 'is_paused' | 'paused_at'>[],
  today: Date = new Date(),
): number {
  const end = startOfDay(today);
  let cents = 0;
  for (const sub of subs) {
    if (!sub.is_paused || !sub.paused_at) continue;
    const pausedAt = parseISO(sub.paused_at);
    const start = parseISO(sub.start_date);
    for (let periods = 0; ; periods += 1) {
      const date = sub.billing_cycle === 'monthly' ? addMonths(start, periods) : addYears(start, periods);
      if (date > end) break;
      if (date > pausedAt) cents += Math.round(sub.price * 100);
    }
  }
  return cents / 100;
}
