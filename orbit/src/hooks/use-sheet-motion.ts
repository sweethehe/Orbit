import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { motion } from '@/constants/theme';

// Feuilles (tag, autorisations) : elles montent du bas avec un léger rebond (ressort) et se ferment
// en glissant vers le bas ; le fond assombri, lui, apparaît et disparaît en fondu avec la Modal.
// Avec « Réduire les animations », la feuille ne bouge pas : seule la Modal joue son fondu.
export function useSheetMotion() {
  const reduced = useReducedMotion();
  const { height } = useWindowDimensions();
  const offset = useSharedValue(reduced ? 0 : height);

  useEffect(() => {
    if (reduced) return;
    offset.set(withSpring(0, { duration: motion.sheetSpring, dampingRatio: motion.sheetDamping }));
  }, [offset, reduced]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));

  // Fait descendre la feuille, puis appelle `then` (qui la retire de l'écran). `set` plutôt que
  // `.value =` : la forme que le React Compiler accepte hors d'un effet (types de Reanimated 4).
  function close(then: () => void) {
    if (reduced) {
      then();
      return;
    }
    offset.set(
      withTiming(height, { duration: motion.sheetClose }, (finished) => {
        if (finished) scheduleOnRN(then);
      }),
    );
  }

  return { sheetStyle, close };
}
