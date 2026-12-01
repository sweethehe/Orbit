import { useWindowDimensions } from 'react-native';

import { textScale } from '@/constants/theme';

// Vrai quand le texte est agrandi au-delà de la plus grande taille standard d'iOS : les éléments
// posés côte à côte passent alors l'un sous l'autre. useWindowDimensions se met à jour dès que
// le réglage change, sans relancer l'app.
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale > textScale.standardMax;
}
