import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';

import { MaxTextScale } from '@/components/app-text';
import { motion, tagColor, textScale } from '@/constants/theme';
import { fadeIn } from '@/lib/animations';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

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
  const segments: { color: string; length: number; offset: number; start: number }[] = [];
  let start = 0;
  for (const group of groups) {
    const fraction = total > 0 ? group.cost / total : 0;
    segments.push({
      color: tagColor(group.colorId),
      length: Math.max(0, fraction * circumference - (groups.length > 1 ? GAP : 0)),
      offset: -start * circumference,
      start: start * circumference,
    });
    start += fraction;
  }
  return segments;
}

export function TagRing({ size, radius, strokeWidth, groups, trackColor, children }: TagRingProps) {
  const circumference = 2 * Math.PI * radius;
  const segments = ringSegments(groups, circumference);
  const reduced = useReducedMotion();
  // L'anneau se dessine de 0 à sa valeur au premier affichage (700 ms) : un trait parcourt le cercle
  // et chaque segment commence quand le précédent est fini. Avec « Réduire les animations »,
  // l'anneau apparaît entier, en fondu.
  const drawn = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    drawn.value = withTiming(1, { duration: motion.rings, easing: Easing.out(Easing.cubic) });
  }, [drawn]);

  return (
    <Animated.View entering={reduced ? fadeIn(motion.rings) : undefined} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {trackColor ? <Circle cx={50} cy={50} r={radius} fill="none" stroke={trackColor} strokeWidth={strokeWidth} /> : null}
        {/* -90° : le premier segment part du haut, comme une horloge. */}
        <G transform="rotate(-90 50 50)">
          {segments.map((segment, index) => (
            <Segment
              key={index}
              segment={segment}
              radius={radius}
              strokeWidth={strokeWidth}
              circumference={circumference}
              drawn={drawn}
            />
          ))}
        </G>
      </Svg>
      {/* Le centre ne déborde pas sur le trait : ses textes peuvent se réduire pour tenir (adjustsFontSizeToFit). */}
      <View style={[styles.center, { paddingHorizontal: (size * (50 - radius + strokeWidth / 2)) / 100 }]}>
        <MaxTextScale value={textScale.standardMax}>{children}</MaxTextScale>
      </View>
    </Animated.View>
  );
}

type SegmentProps = {
  segment: ReturnType<typeof ringSegments>[number];
  radius: number;
  strokeWidth: number;
  circumference: number;
  drawn: SharedValue<number>;
};

// Longueur visible du segment : ce que le trait a déjà parcouru depuis le début du segment.
function Segment({ segment, radius, strokeWidth, circumference, drawn }: SegmentProps) {
  const animatedProps = useAnimatedProps(() => {
    const visible = Math.min(segment.length, Math.max(0, drawn.value * circumference - segment.start));
    return { strokeDasharray: [visible, circumference] };
  });

  return (
    <AnimatedCircle
      cx={50}
      cy={50}
      r={radius}
      fill="none"
      stroke={segment.color}
      strokeWidth={strokeWidth}
      strokeDashoffset={segment.offset}
      animatedProps={animatedProps}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
