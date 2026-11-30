import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { createContext, use, useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { Modal } from 'react-native';

import { Onboarding } from '@/components/onboarding';
import { useLock } from '@/hooks/use-lock';
import { useReminders } from '@/hooks/use-reminders';
import { useSplashPlaying } from '@/hooks/use-splash';
import { ONBOARDING_KEY, onboardingSteps, type OnboardingStep } from '@/lib/onboarding';

type OnboardingValue = {
  // « Revoir la présentation » dans le profil.
  replay: () => void;
};

const OnboardingContext = createContext<OnboardingValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const reminders = useReminders();
  const lock = useLock();
  const splashPlaying = useSplashPlaying();
  const [isLoaded, setIsLoaded] = useState(false);
  // Écrans de la présentation ouverte ; null quand elle est fermée.
  const [steps, setSteps] = useState<OnboardingStep[] | null>(null);

  function open() {
    setSteps(onboardingSteps({ remindersActive: reminders.active, lockAvailable: lock.available, lockEnabled: lock.enabled }));
  }

  const openFirstTime = useEffectEvent(open);

  // Vue une fois par téléphone : après l'inscription, ou à la première connexion sur ce téléphone.
  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY)
      .catch(() => null)
      .then((seen) => {
        if (seen !== 'true') openFirstTime();
        setIsLoaded(true);
      });
  }, []);

  // « Passer » et « C'est parti » mènent à l'accueil, même quand la présentation a été relancée du profil.
  function finish() {
    setSteps(null);
    AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.navigate('/');
  }

  // Évite d'afficher l'accueil une fraction de seconde avant la présentation.
  if (!isLoaded) return null;

  // Attend la fin du splash et le déverrouillage : sinon elle s'afficherait par-dessus l'écran
  // verrouillé, et montrerait l'app sans Face ID.
  return (
    <OnboardingContext value={{ replay: open }}>
      {children}
      <Modal visible={steps !== null && !splashPlaying && !lock.locked} animationType="fade" onRequestClose={finish} statusBarTranslucent navigationBarTranslucent>
        {steps ? <Onboarding steps={steps} onFinish={finish} /> : null}
      </Modal>
    </OnboardingContext>
  );
}

export function useOnboarding(): OnboardingValue {
  const value = use(OnboardingContext);
  if (!value) throw new Error('useOnboarding doit être utilisé à l’intérieur de OnboardingProvider');
  return value;
}
