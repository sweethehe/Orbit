import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/app-text';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  help?: string;
  // Éléments posés dans le champ, à gauche (aperçu d'icône) ou à droite (symbole €).
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function TextField({ label, error, help, leading, trailing, onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <AppText variant="label" color={Colors.inkMuted}>
        {label}
      </AppText>
      <View>
        <TextInput
          aria-label={label}
          placeholderTextColor={Colors.inkMuted}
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
            focused && styles.focused,
            error && styles.invalid,
            leading ? styles.withLeading : null,
            trailing ? styles.withTrailing : null,
          ]}
          {...rest}
        />
        {leading ? <View style={styles.leading}>{leading}</View> : null}
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
      {error ? (
        <AppText variant="caption" color={Colors.danger}>
          {error}
        </AppText>
      ) : help ? (
        <AppText variant="caption" color={Colors.inkMuted}>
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
    ...Typography.bodyLg,
    height: 52,
    borderWidth: 1,
    borderColor: Colors.lineStrong,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceRaised,
    color: Colors.ink,
    paddingHorizontal: Spacing[4],
  },
  focused: {
    borderWidth: 1.5,
    borderColor: Colors.ink,
  },
  invalid: {
    borderWidth: 1.5,
    borderColor: Colors.danger,
  },
  withLeading: {
    paddingLeft: 52,
  },
  withTrailing: {
    paddingRight: 40,
  },
  leading: {
    position: 'absolute',
    left: 10,
    top: 10,
  },
  trailing: {
    position: 'absolute',
    right: Spacing[4],
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});
