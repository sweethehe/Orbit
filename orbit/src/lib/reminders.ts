import { addDays, addMinutes, differenceInCalendarDays, format, isSameDay, parseISO, set, startOfDay, startOfMinute, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';

import { formatEuro, nextBillingDate, reminder } from '@/lib/billing';
import type { Subscription } from '@/types/database';

// Réglages du bloc « Rappels » du profil, gardés sur le téléphone.
export type ReminderSettings = {
  enabled: boolean;
  threeDays: boolean;
  dayBefore: boolean;
  sameDay: boolean;
};

// Par défaut : 3 jours avant et la veille cochés ; l'interrupteur reste coupé tant que
// la permission n'est pas accordée.
export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { enabled: false, threeDays: true, dayBefore: true, sameDay: false };

export type PlannedNotification = {
  date: Date;
  title: string;
  body: string;
  // Écran ouvert quand on touche la notification : le détail, ou l'accueil pour un regroupement.
  url: string;
};

type Sub = Pick<Subscription, 'id' | 'name' | 'price' | 'billing_cycle' | 'start_date' | 'is_paused' | 'is_trial'>;

// iOS ne garde que 64 notifications programmées : on garde les plus proches.
export const MAX_SCHEDULED = 64;
const REMINDER_HOUR = 9;

const WHEN: Record<number, string> = { 3: 'dans 3 jours', 1: 'demain', 0: 'aujourd’hui' };

function offsets(settings: ReminderSettings): number[] {
  return [settings.threeDays && 3, settings.dayBefore && 1, settings.sameDay && 0].filter((offset) => offset !== false);
}

function singleTexts(sub: Sub, due: Date, offset: number, trial: boolean): { title: string; body: string } {
  const price = formatEuro(sub.price);
  if (trial) {
    const unit = sub.billing_cycle === 'monthly' ? 'par mois' : 'par an';
    return {
      title: `Ton essai ${sub.name} se termine ${WHEN[offset]}`,
      body: `Ensuite, ${price} ${unit}. Résilie avant si tu ne le gardes pas.`,
    };
  }
  const texts: Record<number, { title: string; body: string }> = {
    // Trois jours avant, le jour de la semaine suffit : « 13,49 € prévus jeudi ».
    3: { title: `${sub.name} revient dans 3 jours`, body: `${price} prévus ${format(due, 'EEEE', { locale: fr })}. Tu l’utilises toujours ?` },
    1: { title: `${sub.name}, c’est demain`, body: `${price} partent demain. Encore temps de le mettre en pause.` },
    0: { title: `${sub.name} passe aujourd’hui`, body: `${price} quittent ton compte aujourd’hui.` },
  };
  return texts[offset];
}

// « Netflix et Spotify », « Netflix, Spotify et iCloud+ ».
function joinNames(names: string[]): string {
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`;
}

// Notifications à programmer : pour chaque abonnement actif, sa prochaine échéance moins chaque
// délai coché, à 9 h 00. Un rappel dont l'heure est passée est sauté. Les prélèvements du même
// jour donnent une seule notification (« 2 prélèvements demain »).
export function planNotifications(subs: Sub[], settings: ReminderSettings, now: Date = new Date()): PlannedNotification[] {
  if (!settings.enabled) return [];
  // Clé : jour du prélèvement et délai (« 2026-11-12/1 » = la veille du 12 novembre).
  const byDay = new Map<string, { date: Date; offset: number; due: Date; items: { sub: Sub; trial: boolean }[] }>();

  for (const sub of subs) {
    if (sub.is_paused) continue;
    const due = nextBillingDate(sub, now);
    const trial = reminder(sub, now).trial;
    for (const offset of offsets(settings)) {
      const date = set(subDays(due, offset), { hours: REMINDER_HOUR, minutes: 0, seconds: 0, milliseconds: 0 });
      if (date <= now) continue;
      const key = `${format(due, 'yyyy-MM-dd')}/${offset}`;
      const group = byDay.get(key) ?? { date, offset, due, items: [] };
      group.items.push({ sub, trial });
      byDay.set(key, group);
    }
  }

  return [...byDay.values()]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, MAX_SCHEDULED)
    .map(({ date, offset, due, items }) => {
      if (items.length === 1) {
        const { sub, trial } = items[0];
        return { date, ...singleTexts(sub, due, offset, trial), url: `/subscription/${sub.id}` };
      }
      const sorted = items.map(({ sub }) => sub).sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
      const cents = sorted.reduce((sum, sub) => sum + Math.round(sub.price * 100), 0);
      return {
        date,
        title: `${sorted.length} prélèvements ${WHEN[offset]}`,
        body: `${joinNames(sorted.map((sub) => sub.name))}, ${formatEuro(cents / 100)} au total.`,
        url: '/',
      };
    });
}

// « Tester un rappel » (outil de démonstration) : à la prochaine minute pleine, ou à la suivante si
// elle tombe dans moins de 10 secondes, pour laisser le temps de verrouiller le téléphone.
export function testReminderDate(now: Date): Date {
  const next = addMinutes(startOfMinute(now), 1);
  return next.getTime() - now.getTime() < 10_000 ? addMinutes(next, 1) : next;
}

// Reprend un vrai rappel du jour (calculé depuis minuit, tous les délais cochés), pour que son texte
// reste juste. Sans rappel aujourd'hui, celui d'un Netflix à 13,49 € prélevé demain.
export function testReminder(subs: Sub[], now: Date = new Date()): PlannedNotification {
  const date = testReminderDate(now);
  const all = { enabled: true, threeDays: true, dayBefore: true, sameDay: true };
  const today = planNotifications(subs, all, startOfDay(now)).find((planned) => isSameDay(planned.date, now));
  if (today) return { ...today, date };
  const netflix = { id: '', name: 'Netflix', price: 13.49, billing_cycle: 'monthly' as const, start_date: '', is_paused: false, is_trial: false };
  return { date, ...singleTexts(netflix, addDays(now, 1), 1, false), url: '/' };
}

// Ligne « Rappels » de la fiche détail : « 3 jours avant, la veille », ou « Désactivés ».
export function remindersLabel(settings: ReminderSettings, active: boolean, paused: boolean): string {
  if (paused) return 'Aucun pendant la pause';
  const moments = [settings.threeDays && '3 jours avant', settings.dayBefore && 'la veille', settings.sameDay && 'le jour même'].filter(
    (moment) => moment !== false,
  );
  if (!active || moments.length === 0) return 'Désactivés';
  const text = moments.join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Feuille « Ne rate plus aucun prélèvement » proposée sans qu'on la demande : une fois après
// le premier ajout, puis une fois au moins 7 jours après un « Plus tard » ; ensuite, seulement
// depuis le profil. Jamais si la fenêtre système a déjà été montrée.
export type ReminderOffers = {
  // Nombre de fois où la feuille a été proposée d'elle-même (0, 1 ou 2).
  shown: number;
  // Date du dernier « Plus tard », au format ISO.
  laterAt: string | null;
};

export const DEFAULT_REMINDER_OFFERS: ReminderOffers = { shown: 0, laterAt: null };

export function shouldOfferReminders(
  offers: ReminderOffers,
  moment: 'first-add' | 'open',
  permissionUndetermined: boolean,
  now: Date = new Date(),
): boolean {
  if (!permissionUndetermined) return false;
  if (moment === 'first-add') return offers.shown === 0;
  return offers.shown === 1 && offers.laterAt !== null && differenceInCalendarDays(now, parseISO(offers.laterAt)) >= 7;
}
