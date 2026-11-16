import {
  annualCost,
  budgetShare,
  countdown,
  costByTag,
  formatAmount,
  formatEuro,
  formatShortDate,
  isInTrial,
  monthlyCost,
  monthlyTotal,
  nextBillingDate,
  reminder,
  sortSubscriptions,
  spokenLabel,
  trialProgress,
  upcomingBillingDates,
  upcomingWeek,
} from '@/lib/billing';
import type { BillingCycle } from '@/types/database';

// Les mois commencent à 0 dans new Date : new Date(2026, 0, 31) est le 31 janvier 2026.
const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);

function sub(overrides: {
  name?: string;
  price?: number;
  billing_cycle?: BillingCycle;
  start_date?: string;
  is_paused?: boolean;
  is_trial?: boolean;
}) {
  return {
    name: 'Netflix',
    price: 10,
    billing_cycle: 'monthly' as BillingCycle,
    start_date: '2026-01-15',
    is_paused: false,
    is_trial: false,
    ...overrides,
  };
}

// Les espaces insécables produits par Intl sont remplacés par des espaces simples pour comparer.
const plain = (text: string) => text.replace(/[  ]/g, ' ');

describe('nextBillingDate', () => {
  it('renvoie la date de départ si elle est dans le futur', () => {
    expect(nextBillingDate(sub({ start_date: '2026-12-01' }), day(2026, 10, 29))).toEqual(day(2026, 12, 1));
  });

  it('renvoie aujourd’hui si le prélèvement tombe aujourd’hui', () => {
    expect(nextBillingDate(sub({ start_date: '2026-01-29' }), day(2026, 10, 29))).toEqual(day(2026, 10, 29));
  });

  it('ajoute des mois jusqu’à atteindre aujourd’hui ou après', () => {
    expect(nextBillingDate(sub({ start_date: '2026-01-15' }), day(2026, 10, 29))).toEqual(day(2026, 11, 15));
  });

  it('ajoute des années pour un abonnement annuel', () => {
    expect(
      nextBillingDate(sub({ billing_cycle: 'yearly', start_date: '2024-03-10' }), day(2026, 10, 29)),
    ).toEqual(day(2027, 3, 10));
  });

  it('prend le dernier jour du mois quand le jour n’existe pas', () => {
    expect(nextBillingDate(sub({ start_date: '2026-01-31' }), day(2026, 2, 1))).toEqual(day(2026, 2, 28));
  });

  it('repart du jour d’origine après un mois court (31 janvier → 31 mars)', () => {
    expect(nextBillingDate(sub({ start_date: '2026-01-31' }), day(2026, 3, 1))).toEqual(day(2026, 3, 31));
  });

  it('gère le 29 février des années bissextiles', () => {
    expect(nextBillingDate(sub({ start_date: '2028-01-31' }), day(2028, 2, 1))).toEqual(day(2028, 2, 29));
  });
});

describe('upcomingBillingDates', () => {
  it('renvoie les 3 prochaines échéances d’un mensuel', () => {
    expect(upcomingBillingDates(sub({ start_date: '2026-01-15' }), 3, day(2026, 10, 29))).toEqual([
      day(2026, 11, 15),
      day(2026, 12, 15),
      day(2027, 1, 15),
    ]);
  });

  it('garde le jour d’origine après un mois court (31 janvier)', () => {
    expect(upcomingBillingDates(sub({ start_date: '2026-01-31' }), 3, day(2026, 2, 1))).toEqual([
      day(2026, 2, 28),
      day(2026, 3, 31),
      day(2026, 4, 30),
    ]);
  });

  it('compte l’échéance du jour comme la première', () => {
    expect(upcomingBillingDates(sub({ start_date: '2026-01-29' }), 3, day(2026, 10, 29))[0]).toEqual(day(2026, 10, 29));
  });

  it('avance d’un an pour un annuel', () => {
    expect(
      upcomingBillingDates(sub({ billing_cycle: 'yearly', start_date: '2024-03-10' }), 3, day(2026, 10, 29)),
    ).toEqual([day(2027, 3, 10), day(2028, 3, 10), day(2029, 3, 10)]);
  });
});

describe('fiche détail', () => {
  it('affiche le compte à rebours en J-X, et « Aujourd’hui » à 0', () => {
    expect(countdown(3)).toBe('J-3');
    expect(countdown(1)).toBe('J-1');
    expect(countdown(0)).toBe('Aujourd’hui');
  });

  it('calcule la part du budget, arrondie à l’unité', () => {
    expect(budgetShare(13.49, 150)).toBe(9);
    expect(budgetShare(75, 150)).toBe(50);
    expect(budgetShare(0, 150)).toBe(0);
  });

  it('masque la part du budget sans budget', () => {
    expect(budgetShare(13.49, null)).toBeNull();
    expect(budgetShare(13.49, 0)).toBeNull();
  });

  it('remplit la barre d’essai jour après jour, avec 6 % au minimum', () => {
    expect(trialProgress(30)).toBe(6);
    expect(trialProgress(15)).toBe(50);
    expect(trialProgress(3)).toBe(90);
    expect(trialProgress(0)).toBe(100);
  });
});

describe('reminder', () => {
  const today = day(2026, 10, 29);

  it.each([
    ['2026-01-29', 'Aujourd’hui', '29 oct.'],
    ['2026-01-30', 'Demain', '30 oct.'],
    ['2026-01-31', null, 'Dans 2 jours'],
    ['2026-01-05', null, 'Dans 7 jours'],
    ['2026-01-06', null, '6 nov.'],
  ])('abonnement du %s : badge %s, texte %s', (start, badge, text) => {
    const r = reminder(sub({ start_date: start }), today);
    expect(r.badge).toBe(badge);
    expect(r.text).toBe(text);
    expect(r.trial).toBe(false);
  });

  it.each([
    ['2026-10-29', 'Fin aujourd’hui', '29 oct.'],
    ['2026-10-30', 'Fin demain', '30 oct.'],
    ['2026-11-03', null, '5 jours d’essai restants'],
  ])('essai finissant le %s : badge %s, texte %s', (end, badge, text) => {
    const r = reminder(sub({ is_trial: true, start_date: end }), today);
    expect(r.badge).toBe(badge);
    expect(r.text).toBe(text);
    expect(r.trial).toBe(true);
  });

  it('un essai terminé redevient un abonnement normal', () => {
    const r = reminder(sub({ is_trial: true, start_date: '2026-09-01' }), today);
    expect(r.trial).toBe(false);
    expect(r.text).toBe('Dans 3 jours');
  });
});

describe('essai gratuit', () => {
  const today = day(2026, 10, 29);

  it('est en cours tant que la date de fin n’est pas atteinte', () => {
    expect(isInTrial(sub({ is_trial: true, start_date: '2026-11-03' }), today)).toBe(true);
    expect(isInTrial(sub({ is_trial: true, start_date: '2026-10-29' }), today)).toBe(false);
    expect(isInTrial(sub({ start_date: '2026-11-03' }), today)).toBe(false);
  });

  it('coûte 0 pendant l’essai, puis son prix', () => {
    expect(monthlyCost(sub({ price: 13.49, is_trial: true, start_date: '2026-11-03' }), today)).toBe(0);
    expect(monthlyCost(sub({ price: 13.49, is_trial: true, start_date: '2026-10-29' }), today)).toBe(13.49);
  });

  it('est exclu du total', () => {
    const subs = [sub({ price: 13.49 }), sub({ price: 89.9, billing_cycle: 'yearly', is_trial: true, start_date: '2026-11-12' })];
    expect(monthlyTotal(subs, today)).toBe(13.49);
  });
});

describe('spokenLabel', () => {
  const today = day(2026, 10, 29);

  it('lit une ligne d’une traite', () => {
    expect(plain(spokenLabel(sub({ price: 13.49, start_date: '2026-01-30' }), today))).toBe('Netflix, 13,49 € par mois, prélevé demain');
    expect(plain(spokenLabel(sub({ price: 13.49, start_date: '2026-01-02' }), today))).toBe('Netflix, 13,49 € par mois, prélevé dans 4 jours');
    expect(plain(spokenLabel(sub({ price: 13.49, start_date: '2026-01-12' }), today))).toBe('Netflix, 13,49 € par mois, prélevé le 12 novembre');
    expect(plain(spokenLabel(sub({ price: 13.49, is_paused: true }), today))).toBe('Netflix, 13,49 € par mois, en pause');
    expect(plain(spokenLabel(sub({ price: 89.9, billing_cycle: 'yearly', is_trial: true, start_date: '2026-11-03' }), today))).toBe(
      'Netflix, 89,90 € par an, essai gratuit, 5 jours d’essai restants',
    );
  });
});

describe('costByTag', () => {
  it('regroupe le coût mensuel par couleur de tag, du plus gros au plus petit', () => {
    const today = day(2026, 10, 29);
    const subs = [
      { ...sub({ price: 10 }), tag: { color: 'coral' } },
      { ...sub({ price: 5 }), tag: { color: 'coral' } },
      { ...sub({ price: 20 }), tag: null },
      { ...sub({ price: 50, is_paused: true }), tag: { color: 'ocean' } },
    ];
    expect(costByTag(subs, today)).toEqual([
      { colorId: null, cost: 20 },
      { colorId: 'coral', cost: 15 },
    ]);
  });
});

describe('formatShortDate', () => {
  it('affiche la date au format français court', () => {
    expect(formatShortDate(day(2026, 11, 12))).toBe('12 nov.');
  });
});

describe('monthlyTotal', () => {
  it('additionne les mensuels et les annuels divisés par 12', () => {
    const subs = [
      sub({ price: 13.49 }),
      sub({ price: 11.12 }),
      sub({ price: 120, billing_cycle: 'yearly' }),
    ];
    expect(monthlyTotal(subs)).toBe(34.61);
  });

  it('exclut les abonnements en pause', () => {
    expect(monthlyTotal([sub({ price: 13.49 }), sub({ price: 50, is_paused: true })])).toBe(13.49);
  });

  it('arrondit au centime', () => {
    expect(monthlyTotal([sub({ price: 100, billing_cycle: 'yearly' })])).toBe(8.33);
  });

  it('vaut 0 sans abonnement', () => {
    expect(monthlyTotal([])).toBe(0);
  });
});

describe('annualCost', () => {
  it('multiplie par 12 un mensuel', () => {
    expect(annualCost(sub({ price: 13.49 }))).toBe(161.88);
  });

  it('garde le prix d’un annuel', () => {
    expect(annualCost(sub({ price: 69.99, billing_cycle: 'yearly' }))).toBe(69.99);
  });
});

describe('formatEuro', () => {
  it('affiche les euros au format français', () => {
    expect(plain(formatEuro(107.05))).toBe('107,05 €');
    expect(plain(formatEuro(1260.74))).toBe('1 260,74 €');
  });
});

describe('formatAmount', () => {
  it('affiche le montant sans symbole', () => {
    expect(plain(formatAmount(0))).toBe('0,00');
    expect(plain(formatAmount(1260.74))).toBe('1 260,74');
  });
});

describe('upcomingWeek', () => {
  const today = day(2026, 10, 29);

  it('compte les prélèvements actifs des 7 prochains jours', () => {
    const subs = [
      sub({ price: 13.49, start_date: '2026-01-30' }), // demain
      sub({ price: 11.12, start_date: '2026-01-05' }), // 5 novembre, dans 7 jours
      sub({ price: 9.99, start_date: '2026-01-06' }), // 6 novembre, dans 8 jours
      sub({ price: 50, start_date: '2026-01-30', is_paused: true }),
    ];
    expect(upcomingWeek(subs, today)).toEqual({ count: 2, total: 24.61 });
  });

  it('renvoie zéro sans prélèvement proche', () => {
    expect(upcomingWeek([], today)).toEqual({ count: 0, total: 0 });
  });
});

describe('sortSubscriptions', () => {
  it('trie les actifs par prochaine échéance, puis par nom, et met les pauses à la fin', () => {
    const today = day(2026, 10, 29);
    const subs = [
      sub({ name: 'Spotify', start_date: '2026-01-05' }),
      sub({ name: 'Zwift', is_paused: true }),
      sub({ name: 'Netflix', start_date: '2026-01-30' }),
      sub({ name: 'Adobe', is_paused: true }),
      sub({ name: 'Deezer', start_date: '2026-01-05' }),
    ];
    expect(sortSubscriptions(subs, today).map((s) => s.name)).toEqual([
      'Netflix',
      'Deezer',
      'Spotify',
      'Adobe',
      'Zwift',
    ]);
  });
});
