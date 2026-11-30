export const ONBOARDING_KEY = 'orbit.onboardingSeen';

export type OnboardingStep = 'overview' | 'savings' | 'gestures' | 'reminders' | 'lock';

// Les écrans d'autorisation déjà accordée ne sont pas remontrés (F11, « Revoir la présentation ») ;
// celui du verrouillage est sauté sur un téléphone sans biométrie.
export function onboardingSteps(state: { remindersActive: boolean; lockAvailable: boolean; lockEnabled: boolean }): OnboardingStep[] {
  const steps: OnboardingStep[] = ['overview', 'savings', 'gestures'];
  if (!state.remindersActive) steps.push('reminders');
  if (state.lockAvailable && !state.lockEnabled) steps.push('lock');
  return steps;
}

// Glisser mène jusqu'au premier écran d'autorisation, pas au-delà : il faut y répondre par un bouton.
export function lastSwipeableIndex(steps: OnboardingStep[], current: number): number {
  const firstPermission = steps.findIndex((step) => step === 'reminders' || step === 'lock');
  const limit = firstPermission === -1 ? steps.length - 1 : firstPermission;
  return Math.max(limit, current);
}
