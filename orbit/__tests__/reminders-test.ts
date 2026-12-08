import { addDays, format } from 'date-fns';

import { formatEuro } from '@/lib/billing';
import {
  DEFAULT_REMINDER_SETTINGS,
  MAX_SCHEDULED,
  planNotifications,
  remindersLabel,
  shouldOfferReminders,
  testReminder,
  testReminderDate,
} from '@/lib/reminders';
import type { BillingCycle } from '@/types/database';

// Les mois commencent à 0 dans new Date : new Date(2026, 9, 30, 8) est le 30 octobre 2026 à 8 h.
const at = (month: number, date: number, hours = 0) => new Date(2026, month - 1, date, hours);

const ON = { ...DEFAULT_REMINDER_SETTINGS, enabled: true };

function sub(overrides: {
  id?: string;
  name?: string;
  price?: number;
  billing_cycle?: BillingCycle;
  start_date?: string;
  is_paused?: boolean;
  is_trial?: boolean;
}) {
  return {
    id: 'netflix',
    name: 'Netflix',
    price: 13.49,
    billing_cycle: 'monthly' as BillingCycle,
    start_date: '2025-11-02',
    is_paused: false,
    is_trial: false,
    ...overrides,
  };
}

describe('planNotifications', () => {
  it('programme 3 jours avant et la veille à 9 h 00, avec les textes du cahier des charges', () => {
    // Le 2 novembre 2026 est un lundi.
    const planned = planNotifications([sub({})], ON, at(10, 30, 8));
    expect(planned).toEqual([
      {
        date: at(10, 30, 9),
        title: 'Netflix revient dans 3 jours',
        body: `${formatEuro(13.49)} prévus lundi. Tu l’utilises toujours ?`,
        url: '/subscription/netflix',
      },
      {
        date: at(11, 1, 9),
        title: 'Netflix, c’est demain',
        body: `${formatEuro(13.49)} partent demain. Encore temps de le mettre en pause.`,
        url: '/subscription/netflix',
      },
    ]);
  });

  it('ajoute le jour même quand il est coché', () => {
    const planned = planNotifications([sub({})], { ...ON, threeDays: false, dayBefore: false, sameDay: true }, at(10, 30, 8));
    expect(planned).toEqual([
      {
        date: at(11, 2, 9),
        title: 'Netflix passe aujourd’hui',
        body: `${formatEuro(13.49)} quittent ton compte aujourd’hui.`,
        url: '/subscription/netflix',
      },
    ]);
  });

  it('saute un rappel dont l’heure est passée', () => {
    // Le 30 octobre à 10 h, le rappel « 3 jours avant » de 9 h est passé ; reste la veille.
    const planned = planNotifications([sub({})], ON, at(10, 30, 10));
    expect(planned.map((n) => n.title)).toEqual(['Netflix, c’est demain']);
  });

  it('regroupe les prélèvements du même jour en une seule notification qui ouvre l’accueil', () => {
    const spotify = sub({ id: 'spotify', name: 'Spotify', price: 9.99 });
    const planned = planNotifications([spotify, sub({})], { ...ON, threeDays: false }, at(10, 30, 8));
    expect(planned).toEqual([
      { date: at(11, 1, 9), title: '2 prélèvements demain', body: `Netflix et Spotify, ${formatEuro(23.48)} au total.`, url: '/' },
    ]);
  });

  it('ne programme rien pour un abonnement en pause, ni quand les rappels sont coupés', () => {
    expect(planNotifications([sub({ is_paused: true })], ON, at(10, 30, 8))).toEqual([]);
    expect(planNotifications([sub({})], DEFAULT_REMINDER_SETTINGS, at(10, 30, 8))).toEqual([]);
  });

  it('prévient de la fin d’un essai gratuit', () => {
    const trial = sub({ start_date: '2026-11-12', is_trial: true });
    const planned = planNotifications([trial], { ...ON, sameDay: true }, at(11, 9, 8));
    expect(planned[1]).toEqual({
      date: at(11, 11, 9),
      title: 'Ton essai Netflix se termine demain',
      body: `Ensuite, ${formatEuro(13.49)} par mois. Résilie avant si tu ne le gardes pas.`,
      url: '/subscription/netflix',
    });
    expect(planned.map((n) => n.title)).toEqual([
      'Ton essai Netflix se termine dans 3 jours',
      'Ton essai Netflix se termine demain',
      'Ton essai Netflix se termine aujourd’hui',
    ]);
  });

  it('dit « par an » pour la fin d’essai d’un abonnement annuel', () => {
    const disney = sub({ id: 'disney', name: 'Disney+', price: 89.9, billing_cycle: 'yearly', start_date: '2026-11-12', is_trial: true });
    const [first] = planNotifications([disney], ON, at(11, 9, 8));
    expect(first.body).toBe(`Ensuite, ${formatEuro(89.9)} par an. Résilie avant si tu ne le gardes pas.`);
  });

  it('garde les 64 notifications les plus proches', () => {
    const now = at(10, 30, 8);
    // 40 abonnements annuels, un par jour à partir du 4 novembre : 80 rappels.
    const subs = Array.from({ length: 40 }, (_, index) =>
      sub({ id: String(index), name: `Service ${index}`, billing_cycle: 'yearly', start_date: format(addDays(now, 5 + index), 'yyyy-MM-dd') }),
    );
    const planned = planNotifications(subs, ON, now);
    expect(planned).toHaveLength(MAX_SCHEDULED);
    expect(planned[0].date).toEqual(at(11, 1, 9));
    expect(planned.every((n, index) => index === 0 || planned[index - 1].date <= n.date)).toBe(true);
  });
});

describe('remindersLabel', () => {
  it('reprend les moments du profil', () => {
    expect(remindersLabel(ON, true, false)).toBe('3 jours avant, la veille');
    expect(remindersLabel({ ...ON, threeDays: false, sameDay: true }, true, false)).toBe('La veille, le jour même');
  });

  it('dit « Désactivés » sans permission ou sans moment coché, et rien pendant une pause', () => {
    expect(remindersLabel(ON, false, false)).toBe('Désactivés');
    expect(remindersLabel({ ...ON, threeDays: false, dayBefore: false }, true, false)).toBe('Désactivés');
    expect(remindersLabel(ON, true, true)).toBe('Aucun pendant la pause');
  });
});

describe('shouldOfferReminders', () => {
  const now = at(11, 20);

  it('propose la feuille après le premier ajout, une seule fois', () => {
    expect(shouldOfferReminders({ shown: 0, laterAt: null }, 'first-add', true, now)).toBe(true);
    expect(shouldOfferReminders({ shown: 1, laterAt: null }, 'first-add', true, now)).toBe(false);
  });

  it('la repropose à l’ouverture 7 jours après « Plus tard », puis plus jamais d’elle-même', () => {
    expect(shouldOfferReminders({ shown: 1, laterAt: at(11, 14).toISOString() }, 'open', true, now)).toBe(false);
    expect(shouldOfferReminders({ shown: 1, laterAt: at(11, 13).toISOString() }, 'open', true, now)).toBe(true);
    expect(shouldOfferReminders({ shown: 2, laterAt: at(11, 1).toISOString() }, 'open', true, now)).toBe(false);
  });

  it('ne la propose plus une fois la fenêtre système passée', () => {
    expect(shouldOfferReminders({ shown: 0, laterAt: null }, 'first-add', false, now)).toBe(false);
  });
});

describe('Tester un rappel (outil de démonstration)', () => {
  it('vise la prochaine minute pleine, ou la suivante si elle tombe dans moins de 10 secondes', () => {
    expect(testReminderDate(new Date(2026, 11, 8, 12, 21, 30))).toEqual(new Date(2026, 11, 8, 12, 22, 0));
    expect(testReminderDate(new Date(2026, 11, 8, 12, 21, 50))).toEqual(new Date(2026, 11, 8, 12, 22, 0));
    expect(testReminderDate(new Date(2026, 11, 8, 12, 21, 51))).toEqual(new Date(2026, 11, 8, 12, 23, 0));
  });

  it('reprend le texte du rappel du jour, même après 9 h 00', () => {
    // Prélèvement le 9 décembre : la veille, c'est aujourd'hui.
    const test = testReminder([sub({ start_date: '2026-01-09' })], new Date(2026, 11, 8, 12, 21, 30));
    expect(test.title).toBe('Netflix, c’est demain');
    expect(test.date).toEqual(new Date(2026, 11, 8, 12, 22, 0));
    expect(test.url).toBe('/subscription/netflix');
  });

  it('sans rappel aujourd’hui, prend l’exemple de Netflix prélevé demain', () => {
    const test = testReminder([], new Date(2026, 11, 8, 12, 21, 30));
    expect(test.title).toBe('Netflix, c’est demain');
    expect(test.url).toBe('/');
  });
});
