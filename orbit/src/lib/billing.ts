import { addMonths, addYears, differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';

import type { Subscription } from '@/types/database';

type BillingFields = Pick<Subscription, 'price' | 'billing_cycle' | 'start_date' | 'is_paused'>;

export function nextBillingDate(
  sub: Pick<Subscription, 'billing_cycle' | 'start_date'>,
  today: Date = new Date(),
): Date {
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

export function reminderLabel(billingDate: Date, today: Date = new Date()): string | null {
  const days = differenceInCalendarDays(billingDate, today);
  if (days === 0) return 'Aujourd’hui';
  if (days === 1) return 'Demain';
  if (days >= 2 && days <= 7) return `Dans ${days} jours`;
  return null;
}

export function formatShortDate(date: Date): string {
  return format(date, 'd MMM', { locale: fr });
}

// Les montants sont additionnés en centimes pour éviter les erreurs d'arrondi des nombres à virgule.
export function monthlyTotal(subs: BillingFields[]): number {
  const cents = subs
    .filter((sub) => !sub.is_paused)
    .reduce((sum, sub) => {
      const priceCents = Math.round(sub.price * 100);
      return sum + (sub.billing_cycle === 'monthly' ? priceCents : priceCents / 12);
    }, 0);
  return Math.round(cents) / 100;
}

// Prélèvements des 7 prochains jours (abonnements actifs), comme la ligne « cette semaine » de la maquette.
export function upcomingWeek(
  subs: (BillingFields & Pick<Subscription, 'start_date'>)[],
  today: Date = new Date(),
): { count: number; total: number } {
  const week = subs.filter(
    (sub) => !sub.is_paused && differenceInCalendarDays(nextBillingDate(sub, today), today) <= 7,
  );
  const cents = week.reduce((sum, sub) => sum + Math.round(sub.price * 100), 0);
  return { count: week.length, total: cents / 100 };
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
