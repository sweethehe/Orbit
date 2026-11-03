import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

// Illustration de l'état vide des maquettes (dessinée en SVG 140 × 140, ici reproduite en cercles de 132 points).
export function OrbitIllustration() {
  return (
    <View style={styles.box} aria-hidden>
      <View style={[styles.circle, styles.outer]} />
      <View style={[styles.circle, styles.dashed]} />
      <View style={[styles.circle, styles.core]} />
      <View style={[styles.circle, styles.planet]} />
    </View>
  );
}

const SIZE = 132;
const scale = SIZE / 140;
const circle = (radius: number, centerX = 70, centerY = 70) => ({
  width: radius * 2 * scale,
  height: radius * 2 * scale,
  borderRadius: radius * scale,
  left: (centerX - radius) * scale,
  top: (centerY - radius) * scale,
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
    borderColor: Colors.line,
  },
  dashed: {
    ...circle(38),
    borderWidth: 2,
    borderColor: Colors.line,
    borderStyle: 'dashed',
  },
  core: {
    ...circle(18),
    backgroundColor: Colors.surfaceSunken,
  },
  planet: {
    ...circle(10, 112, 27),
    backgroundColor: Colors.lime,
  },
});
