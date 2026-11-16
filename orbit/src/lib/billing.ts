import { addMonths, addYears, differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';

import type { Subscription } from '@/types/database';

type Schedule = Pick<Subscription, 'billing_cycle' | 'start_date'>;
type BillingFields = Pick<Subscription, 'price' | 'billing_cycle' | 'start_date' | 'is_paused' | 'is_trial'>;

export function nextBillingDate(sub: Schedule, today: Date = new Date()): Date {
  const start = parseISO(sub.start_date);
  const todayStart = startOfDay(today);
  let periods = 0;
  let candidate = start;
  // On repart toujours de la date d'origine (et non de l'échéance précédente) :
  // un abonnement du 31 janvier tombe le 28 février puis revient au 31 mars.
  while (candidate < todayStart) {
    periods += 1;
    candidate = sub.billing_cycle === 'monthly' ? addMonths(start, periods) : addYears(start, periods);
  }
  return candidate;
}

export function daysUntil(date: Date, today: Date = new Date()): number {
  return differenceInCalendarDays(date, today);
}

// Pour un essai, start_date est la fin de l'essai : il est en cours tant que cette date n'est pas atteinte.
export function isInTrial(sub: Pick<Subscription, 'is_trial' | 'start_date'>, today: Date = new Date()): boolean {
  return sub.is_trial && daysUntil(parseISO(sub.start_date), today) > 0;
}

export function monthlyCost(sub: BillingFields, today: Date = new Date()): number {
  if (sub.is_paused || isInTrial(sub, today)) return 0;
  return sub.billing_cycle === 'monthly' ? sub.price : sub.price / 12;
}

// Les montants sont additionnés en centimes pour éviter les erreurs d'arrondi des nombres à virgule.
export function monthlyTotal(subs: BillingFields[], today: Date = new Date()): number {
  const cents = subs.reduce((sum, sub) => sum + monthlyCost(sub, today) * 100, 0);
  return Math.round(cents) / 100;
}

export type Reminder = {
  // Texte du badge rouge (« Demain », « Fin aujourd'hui »…), ou null.
  badge: string | null;
  // Texte affiché à côté, ou seul : date, « Dans 3 jours », « 5 jours d'essai restants ».
  text: string;
  days: number;
  trial: boolean;
};

export function reminder(sub: Schedule & Pick<Subscription, 'is_trial'>, today: Date = new Date()): Reminder {
  const date = nextBillingDate(sub, today);
  const days = daysUntil(date, today);
  const short = formatShortDate(date);
  const trial = sub.is_trial && daysUntil(parseISO(sub.start_date), today) >= 0;

  if (trial) {
    if (days === 0) return { badge: 'Fin aujourd’hui', text: short, days, trial };
    if (days === 1) return { badge: 'Fin demain', text: short, days, trial };
    return { badge: null, text: `${days} jours d’essai restants`, days, trial };
  }
  if (days === 0) return { badge: 'Aujourd’hui', text: short, days, trial };
  if (days === 1) return { badge: 'Demain', text: short, days, trial };
  if (days <= 7) return { badge: null, text: `Dans ${days} jours`, days, trial };
  return { badge: null, text: short, days, trial };
}

// Phrase lue par VoiceOver et TalkBack pour une ligne : « Netflix, 13,49 € par mois, prélevé demain ».
export function spokenLabel(sub: BillingFields & Pick<Subscription, 'name'>, today: Date = new Date()): string {
  const amount = `${formatEuro(sub.price)} ${sub.billing_cycle === 'monthly' ? 'par mois' : 'par an'}`;
  const r = reminder(sub, today);
  const when = r.badge ? r.badge.toLowerCase() : r.text.startsWith('Dans') ? r.text.toLowerCase() : `le ${formatLongDay(nextBillingDate(sub, today))}`;
  const state = sub.is_paused ? 'en pause' : r.trial ? `essai gratuit, ${r.badge ? r.badge.toLowerCase() : r.text}` : `prélevé ${when}`;
  return `${sub.name}, ${amount}, ${state}`;
}

export function formatShortDate(date: Date): string {
  return format(date, 'd MMM', { locale: fr });
}

function formatLongDay(date: Date): string {
  return format(date, 'd MMMM', { locale: fr });
}

// Prélèvements des 7 prochains jours (abonnements actifs), ligne « dans les 7 jours » de la carte du total.
export function upcomingWeek(subs: BillingFields[], today: Date = new Date()): { count: number; total: number } {
  const week = subs.filter((sub) => !sub.is_paused && daysUntil(nextBillingDate(sub, today), today) <= 7);
  const cents = week.reduce((sum, sub) => sum + Math.round(sub.price * 100), 0);
  return { count: week.length, total: cents / 100 };
}

// Coût mensuel regroupé par couleur de tag (null = sans tag), du plus gros au plus petit : segments de l'anneau.
export function costByTag(
  subs: (BillingFields & { tag: { color: string } | null })[],
  today: Date = new Date(),
): { colorId: string | null; cost: number }[] {
  const groups = new Map<string | null, number>();
  for (const sub of subs) {
    const cost = monthlyCost(sub, today);
    if (cost > 0) groups.set(sub.tag?.color ?? null, (groups.get(sub.tag?.color ?? null) ?? 0) + cost);
  }
  return [...groups.entries()].map(([colorId, cost]) => ({ colorId, cost })).sort((a, b) => b.cost - a.cost);
}

export function annualCost(sub: Pick<Subscription, 'price' | 'billing_cycle'>): number {
  const priceCents = Math.round(sub.price * 100);
  return (sub.billing_cycle === 'monthly' ? priceCents * 12 : priceCents) / 100;
}

const euroFormatter = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

const numberFormatter = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatEuro(amount: number): string {
  return euroFormatter.format(amount);
}

// Le montant seul (« 107,05 »), pour la carte du total où le symbole € est plus petit.
export function formatAmount(amount: number): string {
  return numberFormatter.format(amount);
}

export function sortSubscriptions<T extends Pick<Subscription, 'name' | 'is_paused' | 'billing_cycle' | 'start_date'>>(
  subs: T[],
  today: Date = new Date(),
): T[] {
  const byName = (a: T, b: T) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
  const active = subs
    .filter((sub) => !sub.is_paused)
    .map((sub) => ({ sub, time: nextBillingDate(sub, today).getTime() }))
    .sort((a, b) => a.time - b.time || byName(a.sub, b.sub))
    .map(({ sub }) => sub);
  const paused = subs.filter((sub) => sub.is_paused).sort(byName);
  return [...active, ...paused];
}
