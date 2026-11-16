import { addMonths, addYears, differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';

import type { Subscription } from '@/types/database';

type Schedule = Pick<Subscription, 'billing_cycle' | 'start_date'>;
type BillingFields = Pick<Subscription, 'price' | 'billing_cycle' | 'start_date' | 'is_paused' | 'is_trial'>;

export function nextBillingDate(sub: Schedule, today: Date = new Date()): Date {
  return upcomingBillingDates(sub, 1, today)[0];
}

// La prochaine échéance puis les suivantes, avec la même règle (fiche détail : les 3 prochaines).
export function upcomingBillingDates(sub: Schedule, count: number, today: Date = new Date()): Date[] {
  const start = parseISO(sub.start_date);
  const todayStart = startOfDay(today);
  // On repart toujours de la date d'origine (et non de l'échéance précédente) :
  // un abonnement du 31 janvier tombe le 28 février puis revient au 31 mars.
  const dateAt = (periods: number) =>
    sub.billing_cycle === 'monthly' ? addMonths(start, periods) : addYears(start, periods);
  let periods = 0;
  while (dateAt(periods) < todayStart) periods += 1;
  return Array.from({ length: count }, (_, index) => dateAt(periods + index));
}

// Compte à rebours de la fiche détail : « J-3 », ou « Aujourd'hui » le jour même.
export function countdown(days: number): string {
  return days === 0 ? 'Aujourd’hui' : `J-${days}`;
}

// Part du budget mensuel, en % arrondi à l'unité ; null sans budget (la carte est alors masquée).
export function budgetShare(cost: number, budget: number | null): number | null {
  if (!budget || budget <= 0) return null;
  return Math.round((cost / budget) * 100);
}

// Remplissage de la barre d'essai : un essai de 30 jours se remplit jour après jour,
// avec un minimum visible de 6 % (maquette).
export function trialProgress(daysLeft: number): number {
  return Math.max(6, Math.min(100, Math.round(100 - (daysLeft / 30) * 100)));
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

// « Tu économises X € par mois grâce à tes pauses » : le coût mensuel d'origine des abonnements en pause.
export function monthlySavings(subs: Pick<Subscription, 'price' | 'billing_cycle' | 'is_paused'>[]): number {
  const cents = subs
    .filter((sub) => sub.is_paused)
    .reduce((sum, sub) => sum + (sub.billing_cycle === 'monthly' ? sub.price : sub.price / 12) * 100, 0);
  return Math.round(cents) / 100;
}

export type BudgetStatus = {
  // Part du budget utilisée, en % arrondi : peut dépasser 100.
  percent: number;
  // Remplissage de la barre, plafonné à 100 %.
  fill: number;
  // Écart au-dessus du budget, en euros, ou 0 sous le budget.
  over: number;
};

// Barre de budget de l'accueil et part du budget du profil. null sans budget.
export function budgetStatus(total: number, budget: number | null): BudgetStatus | null {
  if (!budget || budget <= 0) return null;
  const percent = Math.round((total / budget) * 100);
  return { percent, fill: Math.min(100, percent), over: total > budget ? Math.round((total - budget) * 100) / 100 : 0 };
}

// « 150 € » pour un budget rond, « 150,50 € » sinon (maquette).
export function formatBudget(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Phrase sous le formulaire d'abonnement. En orange (over) si le nouveau total dépasse le budget ;
// l'ajout reste possible. Pour un essai, elle rappelle la date de fin et le prix qui suivra.
export function totalAfterLine(input: {
  after: number;
  budget: number | null;
  price: number;
  billingCycle: Subscription['billing_cycle'];
  trialEnd: Date | null;
}): { text: string; over: boolean } {
  const { after, budget, price, billingCycle, trialEnd } = input;
  if (trialEnd) {
    return {
      text: `Gratuit jusqu’au ${formatShortDate(trialEnd)}, puis ${formatEuro(price)} ${billingCycle === 'monthly' ? '/ mois' : '/ an'}`,
      over: false,
    };
  }
  if (budget && budget > 0 && after > budget) {
    return { text: `Ton total passera à ${formatEuro(after)}, au-dessus de ton budget de ${formatBudget(budget)}`, over: true };
  }
  return { text: `Ton total passera à ${formatEuro(after)} par mois`, over: false };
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
