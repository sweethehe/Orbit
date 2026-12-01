import { useEffect, useState, type ReactNode } from 'react';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { hitSlop, motion, radius, size, space, textScale, type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fadeIn } from '@/lib/animations';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  help?: string;
  // Éléments posés dans le champ, à gauche (aperçu d'icône) ou à droite (symbole €).
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function TextField({ label, error, help, leading, trailing, secureTextEntry, onFocus, onBlur, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const reduced = useReducedMotion();
  // Une erreur apparaît (ou change) : le champ tremble de gauche à droite, 3 oscillations en 360 ms.
  // Avec « Réduire les animations », il ne bouge pas ; le message apparaît en fondu dans les deux cas.
  const shake = useSharedValue(0);
  useEffect(() => {
    if (!error || reduced) return;
    const step = { duration: motion.shake / 6 };
    shake.set(
      withSequence(
        withTiming(-motion.shakeDistance, step),
        withTiming(motion.shakeDistance, step),
        withTiming(-motion.shakeDistance, step),
        withTiming(motion.shakeDistance, step),
        withTiming(-motion.shakeDistance, step),
        withTiming(0, step),
      ),
    );
  }, [error, reduced, shake]);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));
  // Un champ mot de passe reçoit l'œil de la maquette pour afficher ou masquer la saisie.
  const eye = secureTextEntry ? (
    <Pressable
      role="button"
      aria-label={revealed ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
      onPress={() => setRevealed((shown) => !shown)}
      hitSlop={hitSlop.chipSmall}
      style={styles.eye}>
      <SymbolView
        name={revealed ? { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' } : { ios: 'eye', android: 'visibility', web: 'visibility' }}
        tintColor={colors.inkMuted}
        size={20}
      />
    </Pressable>
  ) : null;
  const right = trailing ?? eye;
  const borderColor = error ? colors.danger : focused ? colors.ink : colors.lineStrong;

  return (
    <View style={styles.field}>
      <AppText variant="label" color={colors.inkMuted}>
        {label}
      </AppText>
      <Animated.View style={shakeStyle}>
        <TextInput
          aria-label={label}
          maxFontSizeMultiplier={textScale.max}
          placeholderTextColor={colors.inkMuted}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            {
              borderColor,
              borderWidth: error || focused ? 1.5 : 1,
              backgroundColor: colors.surfaceRaised,
              color: colors.ink,
            },
            leading ? styles.withLeading : null,
            right ? styles.withTrailing : null,
          ]}
          secureTextEntry={secureTextEntry && !revealed}
          {...rest}
        />
        {leading ? <View style={styles.leading}>{leading}</View> : null}
        {right ? <View style={styles.trailing}>{right}</View> : null}
      </Animated.View>
      {error ? (
        <Animated.View key={error} entering={fadeIn(motion.toggle)}>
          <AppText variant="caption" color={colors.danger}>
            {error}
          </AppText>
        </Animated.View>
      ) : help ? (
        <AppText variant="caption" color={colors.inkMuted}>
          {help}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  // Hauteur minimale : avec un texte agrandi, le champ grandit au lieu de couper ce qui est tapé.
  input: {
    ...type.bodyLg,
    minHeight: size.field,
    borderRadius: radius.md,
    paddingHorizontal: space[4],
  },
  withLeading: {
    paddingLeft: 52,
  },
  withTrailing: {
    paddingRight: 48,
  },
  leading: {
    position: 'absolute',
    left: 10,
    top: 10,
  },
  eye: {
    width: size.touchMin,
    height: size.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailing: {
    position: 'absolute',
    right: space[1],
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});
