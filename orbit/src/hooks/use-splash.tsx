import * as SplashScreen from 'expo-splash-screen';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedSplash } from '@/components/animated-splash';
import { motion } from '@/constants/theme';

type Phase = 'playing' | 'exiting' | 'done';

// Vrai tant que le splash animé est à l'écran, avant sa sortie : les fenêtres posées par-dessus
// tout (verrouillage, présentation, feuilles) attendent, sinon elles le cacheraient.
const SplashContext = createContext(false);

// Heure du démarrage du code de l'app : les 3,4 s du splash se comptent à partir d'elle.
const launchedAt = Date.now();

type SplashProviderProps = {
  // Session, thème et polices prêts.
  ready: boolean;
  fontsLoaded: boolean;
  children: ReactNode;
};

// Pendant le splash, l'app se prépare dessous (session, préférences, abonnements, rappels).
// Sortie à 3,4 s, ou plus tard si l'app n'est pas prête ; à 8 s au plus, quoi qu'il arrive (F12).
export function SplashProvider({ ready, fontsLoaded, children }: SplashProviderProps) {
  const [phase, setPhase] = useState<Phase>('playing');

  useEffect(() => {
    const timeout = setTimeout(() => setPhase((current) => (current === 'playing' ? 'exiting' : current)), motion.splashMax);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, motion.splashExitAt - (Date.now() - launchedAt));
    const timeout = setTimeout(() => setPhase((current) => (current === 'playing' ? 'exiting' : current)), wait);
    return () => clearTimeout(timeout);
  }, [ready]);

  // Le splash animé est dessiné : on peut retirer le splash natif, identique, sans saut.
  const hideNative = useCallback(() => {
    SplashScreen.hide();
  }, []);
  const finish = useCallback(() => setPhase('done'), []);

  const playing = phase === 'playing';

  return (
    <SplashContext value={playing}>
      {/* Cachée aux lecteurs d'écran (et aux tests Maestro) tant que le splash la recouvre. */}
      <View style={styles.app} aria-hidden={playing}>
        {children}
      </View>
      {phase !== 'done' ? (
        <AnimatedSplash showTexts={fontsLoaded} exiting={phase === 'exiting'} onLayout={hideNative} onExited={finish} />
      ) : null}
    </SplashContext>
  );
}

export function useSplashPlaying(): boolean {
  return use(SplashContext);
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },
});
