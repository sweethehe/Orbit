import { useEffect } from 'react';
import { cancelAnimation, Easing, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

// Valeur qui va de 0 à 1 en boucle (illustrations de la présentation, écran verrouillé) ;
// immobile à 0 avec « Réduire les animations ».
export function useLoop(duration: number, reduced: boolean) {
  const progress = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    progress.set(withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }), -1, false));
    return () => cancelAnimation(progress);
  }, [duration, reduced, progress]);
  return progress;
}
