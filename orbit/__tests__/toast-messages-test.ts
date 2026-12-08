import { monthlySavings } from '@/lib/billing';
import {
  addedMessage,
  deleteConfirmation,
  deletedMessage,
  editedMessage,
  examplesMessage,
  pausedMessage,
  resumedMessage,
} from '@/lib/toast-messages';
import type { BillingCycle } from '@/types/database';

const today = new Date(2026, 10, 16);
// Les espaces insécables produits par Intl sont remplacés par des espaces simples pour comparer.
const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ');

const netflix = { name: 'Netflix', price: 13.49, billing_cycle: 'monthly' as BillingCycle, start_date: '2026-01-29', is_trial: false };
const disney = { name: 'Disney+', price: 89.9, billing_cycle: 'yearly' as BillingCycle, start_date: '2026-11-21', is_trial: true };

describe('textes des toasts', () => {
  it('annonce un ajout avec le prochain prélèvement', () => {
    expect(addedMessage(netflix, today)).toBe('Netflix ajouté · prochain prélèvement le 29 nov.');
  });

  it('annonce un essai ajouté avec sa fin', () => {
    expect(addedMessage(disney, today)).toBe('Essai Disney+ ajouté · gratuit jusqu’au 21 nov.');
  });

  it('compte les exemples réellement ajoutés', () => {
    expect(examplesMessage(7)).toBe('7 exemples ajoutés');
    expect(examplesMessage(1)).toBe('1 exemple ajouté');
    expect(examplesMessage(0)).toBe('Les exemples sont déjà dans ta liste');
  });

  it('annonce une modification', () => {
    expect(editedMessage(netflix, today)).toBe('Netflix modifié');
    expect(editedMessage(disney, today)).toBe('Essai Disney+ modifié');
  });

  it('annonce une pause avec l’économie par mois, annuel divisé par 12', () => {
    expect(plain(pausedMessage(netflix))).toBe('Netflix en pause · 13,49 € économisés par mois');
    expect(plain(pausedMessage({ ...netflix, name: 'Assurance', price: 120, billing_cycle: 'yearly' }))).toBe(
      'Assurance en pause · 10,00 € économisés par mois',
    );
  });

  it('annonce une reprise avec le prochain prélèvement', () => {
    expect(resumedMessage(netflix, today)).toBe('Netflix repris · prochain prélèvement le 29 nov.');
  });

  it('rappelle de résilier un essai supprimé', () => {
    expect(deletedMessage(netflix, today)).toBe('Netflix supprimé d’Orbit');
    expect(deletedMessage(disney, today)).toBe('Essai Disney+ supprimé · pense à le résilier chez le service');
  });
});

describe('confirmation de suppression', () => {
  it('nomme l’abonnement et rappelle que la suppression ne résilie pas', () => {
    expect(deleteConfirmation(netflix, today)).toEqual({
      title: 'Supprimer Netflix ?',
      message: 'Il sera retiré d’Orbit et de tes rappels. Ça ne le résilie pas chez le service.',
    });
  });

  it('insiste sur la résiliation pour un essai', () => {
    expect(deleteConfirmation(disney, today).message).toBe(
      'L’essai sera retiré d’Orbit, mais pas résilié : pense à le faire chez le service.',
    );
  });
});

describe('économies par mois', () => {
  it('additionne le coût mensuel d’origine des abonnements en pause seulement', () => {
    expect(
      monthlySavings([
        { price: 13.49, billing_cycle: 'monthly', is_paused: true },
        { price: 120, billing_cycle: 'yearly', is_paused: true },
        { price: 29.9, billing_cycle: 'monthly', is_paused: false },
      ]),
    ).toBe(23.49);
  });

  it('vaut 0 sans abonnement en pause', () => {
    expect(monthlySavings([{ price: 13.49, billing_cycle: 'monthly', is_paused: false }])).toBe(0);
  });
});
