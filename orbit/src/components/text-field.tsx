import { useState, type ReactNode } from 'react';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/app-text';
import { hitSlop, radius, size, space, type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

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
      <View>
        <TextInput
          aria-label={label}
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
      </View>
      {error ? (
        <AppText variant="caption" color={colors.danger}>
          {error}
        </AppText>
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
  input: {
    ...type.bodyLg,
    height: size.field,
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
