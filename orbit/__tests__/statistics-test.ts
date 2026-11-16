import { monthBillings, mostExpensive, savingsSinceStart, tagBreakdown } from '@/lib/statistics';
import type { BillingCycle } from '@/types/database';

const today = new Date(2026, 10, 16);
const streaming = { id: 't1', name: 'Streaming', color: 'coral' };
const music = { id: 't2', name: 'Musique', color: 'ocean' };

function sub(overrides: Partial<{
  id: string;
  name: string;
  price: number;
  billing_cycle: BillingCycle;
  start_date: string;
  is_paused: boolean;
  is_trial: boolean;
  paused_at: string | null;
  tag: { id: string; name: string; color: string } | null;
}>) {
  return {
    id: 's1',
    name: 'Netflix',
    price: 10,
    billing_cycle: 'monthly' as BillingCycle,
    start_date: '2026-01-20',
    is_paused: false,
    is_trial: false,
    paused_at: null,
    tag: null,
    ...overrides,
  };
}

describe('répartition par tag', () => {
  const subs = [
    sub({ id: 'a', name: 'Netflix', price: 15, tag: streaming }),
    sub({ id: 'b', name: 'Disney+', price: 5, tag: streaming }),
    sub({ id: 'c', name: 'Spotify', price: 10, tag: music }),
    sub({ id: 'd', name: 'Salle de sport', price: 20, tag: null }),
    sub({ id: 'e', name: 'Assurance', price: 120, billing_cycle: 'yearly', tag: null }),
    sub({ id: 'f', name: 'Deezer', price: 11, tag: music, is_paused: true }),
  ];

  it('additionne le coût mensuel de chaque tag, annuels divisés par 12, sans les pauses', () => {
    expect(tagBreakdown(subs, today).map((group) => [group.label, group.cost])).toEqual([
      ['Sans tag', 30],
      ['Streaming', 20],
      ['Musique', 10],
    ]);
  });

  it('donne le pourcentage de chaque tag sur le total', () => {
    expect(tagBreakdown(subs, today).map((group) => Math.round(group.percent))).toEqual([50, 33, 17]);
  });

  it('ignore un essai en cours', () => {
    expect(tagBreakdown([sub({ is_trial: true, start_date: '2026-11-30' })], today)).toEqual([]);
  });
});

describe('le plus cher', () => {
  it('prend le plus gros coût mensuel parmi les actifs', () => {
    const top = mostExpensive([sub({ name: 'Netflix', price: 15 }), sub({ name: 'Box', price: 30 }), sub({ name: 'Gym', price: 40, is_paused: true })], today);
    expect(top?.sub.name).toBe('Box');
    expect(top?.cost).toBe(30);
  });

  it('compare un annuel par son coût mensuel', () => {
    expect(mostExpensive([sub({ name: 'Assurance', price: 240, billing_cycle: 'yearly' }), sub({ name: 'Box', price: 30 })], today)?.sub.name).toBe('Box');
  });

  it('départage une égalité par le nom', () => {
    expect(mostExpensive([sub({ name: 'Spotify', price: 10 }), sub({ name: 'Deezer', price: 10 })], today)?.sub.name).toBe('Deezer');
  });

  it('ne renvoie rien sans abonnement payant', () => {
    expect(mostExpensive([sub({ is_paused: true })], today)).toBeNull();
  });
});

describe('calendrier du mois', () => {
  it('range chaque prélèvement du mois à son jour, sans les pauses', () => {
    const days = monthBillings(
      [
        sub({ id: 'a', start_date: '2026-01-20' }),
        sub({ id: 'b', start_date: '2026-03-05' }),
        sub({ id: 'c', start_date: '2026-02-20' }),
        sub({ id: 'd', start_date: '2026-01-10', is_paused: true }),
      ],
      today,
    );
    expect([...days.entries()].map(([day, list]) => [day, list.map((item) => item.id)]).sort()).toEqual([
      [20, ['a', 'c']],
      [5, ['b']],
    ]);
  });

  it('montre aussi les jours déjà passés du mois', () => {
    expect([...monthBillings([sub({ start_date: '2026-01-02' })], today).keys()]).toEqual([2]);
  });

  it('n’affiche un annuel que le mois de son échéance', () => {
    expect(monthBillings([sub({ billing_cycle: 'yearly', start_date: '2025-11-08' })], today).get(8)).toHaveLength(1);
    expect(monthBillings([sub({ billing_cycle: 'yearly', start_date: '2025-03-08' })], today).size).toBe(0);
  });

  it('prend le dernier jour du mois pour un abonnement du 31', () => {
    expect([...monthBillings([sub({ start_date: '2026-01-31' })], today).keys()]).toEqual([30]);
  });
});

describe('économies depuis le début', () => {
  it('compte les échéances tombées pendant la pause', () => {
    // En pause depuis le 1er septembre : échéances du 20 septembre et du 20 octobre.
    expect(savingsSinceStart([sub({ price: 13.49, is_paused: true, paused_at: '2026-09-01T10:00:00Z' })], today)).toBe(26.98);
  });

  it('ne compte pas une échéance tombée avant la pause', () => {
    expect(savingsSinceStart([sub({ is_paused: true, paused_at: '2026-11-01T10:00:00Z' })], today)).toBe(0);
  });

  it('ignore les abonnements actifs', () => {
    expect(savingsSinceStart([sub({ paused_at: null })], today)).toBe(0);
  });
});
