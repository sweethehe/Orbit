import { FadeIn, FadeInDown, FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';

import { motion } from '@/constants/theme';

// Avec « Réduire les animations », Reanimated saute d'office à la fin de chaque animation et
// supprime les sorties. Le cahier des charges veut à la place un simple fondu : ces fondus-là
// sont donc marqués ReduceMotion.Never, et les mouvements ne sont pas joués du tout.

export function fadeIn(duration: number) {
  return FadeIn.duration(duration).reduceMotion(ReduceMotion.Never);
}

export function fadeOut(duration: number) {
  return FadeOut.duration(duration).reduceMotion(ReduceMotion.Never);
}

// Fondu et montée (8 points par défaut), après un délai : cascade de la liste, éléments de la présentation.
export function riseIn(reduced: boolean, duration: number, delay = 0, distance: number = motion.riseDistance) {
  if (reduced) return fadeIn(duration);
  return FadeInDown.duration(duration).delay(delay).withInitialValues({ transform: [{ translateY: distance }] });
}

// Une ligne qui change de place (pause, reprise, suppression d'une voisine) glisse vers la nouvelle.
export function rowLayout(reduced: boolean) {
  return reduced ? undefined : LinearTransition.duration(motion.row);
}
