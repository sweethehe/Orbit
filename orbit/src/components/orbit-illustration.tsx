import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { motion } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Illustration de l'état vide des maquettes (dessinée en SVG 140 × 140, ici reproduite en cercles de 132 points).
export function OrbitIllustration() {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  // La planète fait lentement le tour de l'orbite extérieure (8 s), en boucle ; immobile avec
  // « Réduire les animations ».
  const turn = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    turn.set(withRepeat(withTiming(1, { duration: motion.emptyOrbit, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(turn);
  }, [reduced, turn]);
  const orbitStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));

  return (
    <View style={styles.box} aria-hidden>
      <View style={[styles.circle, styles.outer, { borderColor: colors.line }]} />
      <View style={[styles.circle, styles.dashed, { borderColor: colors.line }]} />
      <View style={[styles.circle, styles.core, { backgroundColor: colors.surfaceSunken }]} />
      {/* Toute la vue tourne autour du centre de l'illustration, en emportant la planète. */}
      <Animated.View style={[StyleSheet.absoluteFill, orbitStyle]}>
        <View style={[styles.circle, styles.planet, { backgroundColor: colors.lime }]} />
      </Animated.View>
    </View>
  );
}

const SIZE = 132;
const scale = SIZE / 140;
const circle = (r: number, centerX = 70, centerY = 70) => ({
  width: r * 2 * scale,
  height: r * 2 * scale,
  borderRadius: r * scale,
  left: (centerX - r) * scale,
  top: (centerY - r) * scale,
});

const styles = StyleSheet.create({
  box: {
    width: SIZE,
    height: SIZE,
  },
  circle: {
    position: 'absolute',
  },
  outer: {
    ...circle(60),
    borderWidth: 2,
  },
  dashed: {
    ...circle(38),
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  core: {
    ...circle(18),
  },
  planet: {
    ...circle(10, 112, 27),
  },
});
