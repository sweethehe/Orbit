import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { motion, radius, size, space } from '@/constants/theme';
import { useLoop } from '@/hooks/use-loop';
import { useTheme } from '@/hooks/use-theme';
import { fadeIn } from '@/lib/animations';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

type ButtonProps = {
  label: string;
  // Absent pour un bouton affiché avant que son écran existe (il ne fait alors rien).
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: SymbolViewProps['name'];
  // Bouton qui partage une rangée à parts égales (pied de la fiche détail). Sans marge intérieure,
  // comme la maquette : avec 24 points de chaque côté, « Mettre en pause » passait sur deux lignes.
  inRow?: boolean;
  // « busy » : envoi en cours, une petite planète tourne à la place du texte (Connexion, Inscription).
  // « done » : enregistré, une coche s'affiche (formulaire). Le bouton ignore alors les appuis.
  status?: 'busy' | 'done';
};

export function Button({ label, onPress, variant = 'primary', disabled = false, icon, inRow = false, status }: ButtonProps) {
  const { colors } = useTheme();
  const variants = {
    primary: { background: colors.lime, pressed: colors.limePressed, text: colors.onLime, border: undefined },
    secondary: { background: colors.surfaceRaised, pressed: colors.surfaceSunken, text: colors.ink, border: colors.lineStrong },
    danger: { background: colors.dangerSoft, pressed: colors.dangerSoft, text: colors.danger, border: undefined },
  };
  const current = variants[variant];

  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-busy={status === 'busy'}
      aria-disabled={disabled}
      disabled={disabled || status !== undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        inRow && styles.inRow,
        current.border && { borderWidth: 1, borderColor: current.border },
        { backgroundColor: pressed ? current.pressed : current.background },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {status === 'busy' ? (
        <BusyOrbit color={current.text} />
      ) : status === 'done' ? (
        <Animated.View entering={fadeIn(motion.press)}>
          <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={current.text} size={22} />
        </Animated.View>
      ) : (
        <>
          {icon ? <SymbolView name={icon} tintColor={current.text} size={20} /> : null}
          <AppText variant="bodyLg" color={current.text} style={styles.label}>
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

// Petite planète qui fait le tour d'un anneau en pointillés (1,2 s par tour) ; immobile avec
// « Réduire les animations ».
function BusyOrbit({ color }: { color: string }) {
  const reduced = useReducedMotion();
  const turn = useLoop(motion.busyOrbit, reduced);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));

  return (
    <View style={styles.orbit}>
      <Svg viewBox="0 0 40 40" width={size.busyOrbit} height={size.busyOrbit} style={StyleSheet.absoluteFill}>
        <Circle cx={20} cy={20} r={13} fill="none" strokeWidth={2} strokeDasharray="2 4" stroke={color} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, style]}>
        <Svg viewBox="0 0 40 40" width={size.busyOrbit} height={size.busyOrbit}>
          <Circle cx={20} cy={7} r={4} fill={color} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.field,
    borderRadius: radius.pill,
    paddingHorizontal: space[6],
    flexDirection: 'row',
    gap: space[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  inRow: {
    flex: 1,
    paddingHorizontal: 0,
  },
  // Avec un texte agrandi dans les réglages d'accessibilité, le libellé passe à la ligne, centré.
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
  pressed: {
    transform: [{ scale: motion.pressScale }],
  },
  disabled: {
    opacity: 0.4,
  },
  orbit: {
    width: size.busyOrbit,
    height: size.busyOrbit,
  },
});
