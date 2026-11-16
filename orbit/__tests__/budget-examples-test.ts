import { budgetStatus, formatBudget, nextBillingDate, reminder, totalAfterLine } from '@/lib/billing';
import { buildExamples, EXAMPLE_TAGS } from '@/lib/examples';
import { savingsSinceStart } from '@/lib/statistics';
import { validateBudget } from '@/lib/validation';

// Les espaces insécables produits par Intl sont remplacés par des espaces simples pour comparer.
const plain = (text: string) => text.replace(/[  ]/g, ' ');
const today = new Date(2026, 10, 16);

describe('budget', () => {
  it('donne la part utilisée et le remplissage de la barre', () => {
    expect(budgetStatus(102, 150)).toEqual({ percent: 68, fill: 68, over: 0 });
  });

  it('plafonne la barre à 100 % et donne l’écart au-delà du budget', () => {
    expect(budgetStatus(112, 100)).toEqual({ percent: 112, fill: 100, over: 12 });
  });

  it('ne renvoie rien sans budget', () => {
    expect(budgetStatus(112, null)).toBeNull();
    expect(budgetStatus(112, 0)).toBeNull();
  });

  it('écrit un budget rond sans centimes', () => {
    expect(plain(formatBudget(150))).toBe('150 €');
    expect(plain(formatBudget(150.5))).toBe('150,50 €');
  });

  it('accepte un budget vide ou un montant, refuse le reste', () => {
    expect(validateBudget('')).toBeUndefined();
    expect(validateBudget('150')).toBeUndefined();
    expect(validateBudget('150,50')).toBeUndefined();
    expect(validateBudget('abc')).toBe('Indique un montant, par ex. 100.');
    expect(validateBudget('0')).toBe('Indique un montant, par ex. 100.');
  });
});

describe('phrase du formulaire', () => {
  const base = { price: 13.49, billingCycle: 'monthly' as const, trialEnd: null };

  it('annonce le nouveau total', () => {
    expect(plain(totalAfterLine({ ...base, after: 107.05, budget: null }).text)).toBe('Ton total passera à 107,05 € par mois');
  });

  it('passe en alerte au-dessus du budget', () => {
    const line = totalAfterLine({ ...base, after: 112, budget: 100 });
    expect(plain(line.text)).toBe('Ton total passera à 112,00 €, au-dessus de ton budget de 100 €');
    expect(line.over).toBe(true);
  });

  it('rappelle la fin d’un essai et le prix qui suivra', () => {
    expect(plain(totalAfterLine({ ...base, after: 100, budget: 50, trialEnd: new Date(2026, 10, 21) }).text)).toBe(
      'Gratuit jusqu’au 21 nov., puis 13,49 € / mois',
    );
  });
});

describe('exemples', () => {
  const tagIds = Object.fromEntries(EXAMPLE_TAGS.map((tag, index) => [tag.name, `t${index}`]));
  const rows = buildExamples(today, tagIds);
  const byName = (name: string) => rows.find((row) => row.name === name)!;

  it('ajoute les 7 abonnements du cahier des charges avec leurs tags', () => {
    expect(rows.map((row) => row.name)).toEqual(['Netflix', 'Spotify', 'Box internet', 'Forfait mobile', 'iCloud+', 'Salle de sport', 'Disney+']);
    expect(byName('Box internet').tag_id).toBe(tagIds['Internet & Tél.']);
  });

  it('date chaque exemple à partir du jour même', () => {
    expect(nextBillingDate(byName('iCloud+'), today)).toEqual(today);
    expect(nextBillingDate(byName('Netflix'), today)).toEqual(new Date(2026, 10, 17));
  });

  it('fait de Disney+ un essai qui se termine dans 5 jours', () => {
    expect(byName('Disney+').start_date).toBe('2026-11-21');
    expect(reminder(byName('Disney+'), today).trial).toBe(true);
  });

  it('met la salle de sport en pause avec des économies déjà faites', () => {
    const gym = byName('Salle de sport');
    expect(gym.is_paused).toBe(true);
    expect(savingsSinceStart([gym], today)).toBe(59.98);
  });
});
