import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

// Illustration de l'état vide des maquettes (dessinée en SVG 140 × 140, ici reproduite en cercles de 132 points).
export function OrbitIllustration() {
  const { colors } = useTheme();

  return (
    <View style={styles.box} aria-hidden>
      <View style={[styles.circle, styles.outer, { borderColor: colors.line }]} />
      <View style={[styles.circle, styles.dashed, { borderColor: colors.line }]} />
      <View style={[styles.circle, styles.core, { backgroundColor: colors.surfaceSunken }]} />
      <View style={[styles.circle, styles.planet, { backgroundColor: colors.lime }]} />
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
