import { useEffect } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { fonts, motion, radius, space, textScale } from '@/constants/theme';
import { useLoop } from '@/hooks/use-loop';
import { useTheme } from '@/hooks/use-theme';

export const LOCK_TEXT =
  Platform.OS === 'ios' ? 'Utilise Face ID pour voir tes abonnements.' : 'Utilise ton empreinte pour voir tes abonnements.';

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  // En attendant Face ID : un anneau d'accent pulse autour de la pastille (2,4 s) et une ligne
  // de scan la parcourt de haut en bas (1,8 s), en boucle. Le cadenas se ferme une fois à
  // l'apparition (600 ms). Avec « Réduire les animations », rien ne bouge.
  const pulse = useLoop(motion.facePulse, reduced);
  const scan = useLoop(motion.faceScan, reduced);
  const shackle = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    shackle.set(
      withSequence(
        withTiming(-motion.lockShackle, { duration: 0 }),
        withTiming(1, { duration: motion.lockClose * 0.6 }),
        withTiming(0, { duration: motion.lockClose * 0.4 }),
      ),
    );
  }, [reduced, shackle]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 0 : interpolate(pulse.get(), [0, 1], [0.6, 0]),
    transform: [{ scale: interpolate(pulse.get(), [0, 1], [0.85, 1.35]) }],
  }));
  const scanStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 0 : interpolate(scan.get(), [0, 0.5, 1], [0.2, 1, 0.2]),
    transform: [{ translateY: interpolate(scan.get(), [0, 0.5, 1], [-motion.scanRange, motion.scanRange, -motion.scanRange]) }],
  }));
  const padlockStyle = useAnimatedStyle(() => ({ transform: [{ translateY: shackle.get() }] }));

  return (
    // ScrollView : avec un texte très agrandi, l'écran défile au lieu de pousser « Déverrouiller » hors de vue.
    // flexGrow garde la mise en page de la maquette (bouton en bas) quand tout tient.
    <ScrollView
      style={{ backgroundColor: colors.surface }}
      contentContainerStyle={[styles.screen, { paddingTop: insets.top + space[4], paddingBottom: insets.bottom + space[3] }]}>
      <View style={styles.brand} aria-hidden>
        <Svg viewBox="0 0 100 100" width={30} height={30}>
          <Circle cx={50} cy={50} r={34} fill="none" strokeWidth={6} stroke={colors.ink} />
          <Circle cx={50} cy={50} r={9} fill={colors.ink} />
          <Circle cx={74} cy={26} r={10} strokeWidth={5} fill={colors.lime} stroke={colors.surface} />
        </Svg>
        <AppText style={styles.brandName} maxFontSizeMultiplier={textScale.standardMax}>
          Orbit
        </AppText>
      </View>

      <View style={styles.flex} />

      <View style={styles.badgeBox} aria-hidden>
        <Animated.View style={[styles.pulse, { borderColor: colors.lime }, pulseStyle]} />
        <View style={[styles.badge, { backgroundColor: colors.lime }]}>
          <Animated.View style={padlockStyle}>
            <Svg viewBox="0 0 24 24" width={54} height={54} fill="none" stroke={colors.onLime} strokeWidth={1.6}>
              <Rect x={4} y={11} width={16} height={10} rx={2.5} />
              <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.scan, { backgroundColor: colors.onLime }, scanStyle]} />
        </View>
      </View>
      <AppText variant="titleLg" role="heading" style={styles.title}>
        Orbit est verrouillé
      </AppText>
      <AppText color={colors.inkMuted} style={styles.centered}>
        {LOCK_TEXT}
      </AppText>

      <View style={styles.flex} />

      <View style={styles.action}>
        <Button
          label="Déverrouiller"
          icon={{ ios: 'faceid', android: 'fingerprint', web: 'fingerprint' }}
          onPress={onUnlock}
        />
      </View>
      <AppText variant="caption" color={colors.inkMuted} style={styles.fallback}>
        Le code du téléphone fonctionne aussi.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: space[8],
  },
  flex: {
    flex: 1,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  brandName: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 22,
  },
  badgeBox: {
    width: 132,
    height: 132,
  },
  pulse: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  badge: {
    width: 132,
    height: 132,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  scan: {
    position: 'absolute',
    left: 30,
    right: 30,
    height: 2,
    borderRadius: radius.pill,
  },
  title: {
    marginTop: 28,
    marginBottom: space[2],
    textAlign: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
  },
  fallback: {
    marginTop: 14,
    textAlign: 'center',
  },
});
