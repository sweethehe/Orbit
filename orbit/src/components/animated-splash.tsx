import { useEffect } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText, MaxTextScale } from '@/components/app-text';
import { motion, palettes, size, space, textScale } from '@/constants/theme';
import { fadeIn } from '@/lib/animations';

// Logo du lancement dessiné sur 100 × 100 (maquette), affiché à la taille du splash natif.
const SCALE = size.splashLogo / 100;

type AnimatedSplashProps = {
  // Polices chargées : le nom et la phrase s'affichent alors en fondu (le splash natif n'a que le logo).
  showTexts: boolean;
  exiting: boolean;
  onLayout: () => void;
  onExited: () => void;
};

// Reprend le splash natif à l'identique (même logo, même place, même fond) puis l'anime (F12).
// Il suit le thème du téléphone, comme le splash natif, et non le choix fait dans le profil.
export function AnimatedSplash({ showTexts, exiting, onLayout, onExited }: AnimatedSplashProps) {
  const colors = palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const reduced = useReducedMotion();
  const turn = useSharedValue(0);
  const satellite = useSharedValue(0);
  const exit = useSharedValue(0);

  // La planète fait le tour de l'anneau en 4 s ; le satellite décrit une ellipse en 1,6 s.
  // Avec « Réduire les animations », tout reste immobile : seul le fondu de sortie est joué.
  useEffect(() => {
    if (reduced) return;
    turn.value = withRepeat(withTiming(1, { duration: motion.splashOrbit, easing: Easing.linear }), -1, false);
    satellite.value = withRepeat(withTiming(1, { duration: motion.splashSatellite, easing: Easing.linear }), -1, false);
    return () => {
      cancelAnimation(turn);
      cancelAnimation(satellite);
    };
  }, [reduced, turn, satellite]);

  // Sortie : le logo rétrécit légèrement (92 %) et tout s'efface en fondu (300 ms).
  useEffect(() => {
    if (!exiting) return;
    exit.value = withTiming(1, { duration: motion.splashFade, reduceMotion: ReduceMotion.Never }, (finished) => {
      if (finished) scheduleOnRN(onExited);
    });
  }, [exiting, exit, onExited]);

  const screenStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
    transform: [{ scale: reduced ? 1 : 1 - (1 - motion.splashExitScale) * exit.value }],
  }));
  const planetStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
  const satelliteStyle = useAnimatedStyle(() => {
    const angle = satellite.value * 2 * Math.PI;
    return {
      transform: [
        { translateX: Math.cos(angle) * motion.splashSatelliteX * SCALE },
        { translateY: Math.sin(angle) * motion.splashSatelliteY * SCALE },
      ],
    };
  });

  return (
    <Animated.View
      onLayout={onLayout}
      aria-label="Orbit"
      accessible
      style={[StyleSheet.absoluteFill, styles.screen, { backgroundColor: colors.surface }, screenStyle]}>
      <View style={styles.logo}>
        <Svg viewBox="0 0 100 100" width={size.splashLogo} height={size.splashLogo} style={StyleSheet.absoluteFill}>
          <Circle cx={50} cy={50} r={34} fill="none" strokeWidth={3.5} stroke={colors.ink} />
          <Circle cx={50} cy={50} r={8} fill={colors.ink} />
        </Svg>
        {/* Toute la vue tourne autour du centre du logo : la planète, posée sur l'anneau, le suit. */}
        <Animated.View style={[StyleSheet.absoluteFill, planetStyle]}>
          <Svg viewBox="0 0 100 100" width={size.splashLogo} height={size.splashLogo}>
            <Circle cx={74} cy={26} r={8} strokeWidth={4} fill={colors.lime} stroke={colors.surface} />
          </Svg>
        </Animated.View>
        {/* Absent du splash natif : il apparaît en fondu pour ne pas surgir. */}
        <Animated.View entering={fadeIn(motion.splashFade)} style={[styles.satellite, { backgroundColor: colors.ink }, satelliteStyle]} />
      </View>
      {showTexts ? (
        // Écran de 3,7 s qui reprend le splash natif : ses textes grandissent au plus jusqu'à la plus
        // grande taille standard, et la phrase passe à la ligne si besoin.
        <Animated.View entering={fadeIn(motion.splashFade)} style={styles.texts}>
          <MaxTextScale value={textScale.standardMax}>
            <AppText variant="splash" color={colors.ink}>
              Orbit
            </AppText>
            <AppText variant="label" color={colors.inkMuted} style={styles.centered}>
              Tous tes abonnements, en un coup d’œil.
            </AppText>
          </MaxTextScale>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Seul élément centré : il tombe exactement à la place du logo du splash natif.
  logo: {
    width: size.splashLogo,
    height: size.splashLogo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  satellite: {
    width: size.splashSatellite,
    height: size.splashSatellite,
    borderRadius: size.splashSatellite / 2,
  },
  // Sous le logo, sans le décaler : posés à partir du centre de l'écran.
  texts: {
    position: 'absolute',
    top: '50%',
    left: space[8],
    right: space[8],
    marginTop: size.splashLogo / 2 + 22,
    alignItems: 'center',
    gap: space[3],
  },
  centered: {
    textAlign: 'center',
  },
});
