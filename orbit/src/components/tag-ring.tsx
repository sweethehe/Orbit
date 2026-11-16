import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { tagColor } from '@/constants/theme';

type TagRingProps = {
  // Taille affichée, en points ; le dessin se fait dans un carré de 100 × 100 mis à l'échelle.
  size: number;
  radius: number;
  strokeWidth: number;
  groups: { colorId: string | null; cost: number }[];
  // Cercle de fond sous les segments (carte du total) ; absent dans les statistiques.
  trackColor?: string;
  // Ce qui s'affiche au centre (« 13 abos », « 372,37 € par mois »).
  children?: ReactNode;
};

// Petit espace entre deux segments, comme dans la maquette.
const GAP = 2.5;

// Chaque segment est un cercle dont on ne dessine qu'un arc, de longueur proportionnelle
// au coût du tag ; il commence là où le précédent s'arrête : on cumule les fractions déjà dessinées.
function ringSegments(groups: TagRingProps['groups'], circumference: number) {
  const total = groups.reduce((sum, group) => sum + group.cost, 0);
  const segments: { color: string; length: number; offset: number }[] = [];
  let start = 0;
  for (const group of groups) {
    const fraction = total > 0 ? group.cost / total : 0;
    segments.push({
      color: tagColor(group.colorId),
      length: Math.max(0, fraction * circumference - (groups.length > 1 ? GAP : 0)),
      offset: -start * circumference,
    });
    start += fraction;
  }
  return segments;
}

export function TagRing({ size, radius, strokeWidth, groups, trackColor, children }: TagRingProps) {
  const circumference = 2 * Math.PI * radius;
  const segments = ringSegments(groups, circumference);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {trackColor ? <Circle cx={50} cy={50} r={radius} fill="none" stroke={trackColor} strokeWidth={strokeWidth} /> : null}
        {/* -90° : le premier segment part du haut, comme une horloge. */}
        <G transform="rotate(-90 50 50)">
          {segments.map((segment, index) => (
            <Circle
              key={index}
              cx={50}
              cy={50}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${segment.length} ${circumference}`}
              strokeDashoffset={segment.offset}
            />
          ))}
        </G>
      </Svg>
      <View style={styles.center}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
