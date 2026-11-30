import { lastSwipeableIndex, onboardingSteps } from '@/lib/onboarding';

describe('onboardingSteps', () => {
  it('montre les cinq écrans sur un téléphone neuf avec biométrie', () => {
    expect(onboardingSteps({ remindersActive: false, lockAvailable: true, lockEnabled: false })).toEqual([
      'overview',
      'savings',
      'gestures',
      'reminders',
      'lock',
    ]);
  });

  it('saute l’écran 5 sans biométrie', () => {
    expect(onboardingSteps({ remindersActive: false, lockAvailable: false, lockEnabled: false })).toEqual([
      'overview',
      'savings',
      'gestures',
      'reminders',
    ]);
  });

  it('ne remontre pas les autorisations déjà accordées', () => {
    expect(onboardingSteps({ remindersActive: true, lockAvailable: true, lockEnabled: true })).toEqual([
      'overview',
      'savings',
      'gestures',
    ]);
  });
});

describe('lastSwipeableIndex', () => {
  const all = onboardingSteps({ remindersActive: false, lockAvailable: true, lockEnabled: false });

  it('arrête le glissement sur l’écran des rappels', () => {
    expect(lastSwipeableIndex(all, 0)).toBe(3);
  });

  it('ouvre l’écran 5 une fois l’écran 4 passé par un bouton', () => {
    expect(lastSwipeableIndex(all, 4)).toBe(4);
  });

  it('laisse glisser jusqu’au bout sans écran d’autorisation', () => {
    expect(lastSwipeableIndex(['overview', 'savings', 'gestures'], 0)).toBe(2);
  });
});
