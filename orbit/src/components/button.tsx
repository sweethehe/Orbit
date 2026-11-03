import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Colors, Radius, Spacing } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

type ButtonProps = {
  label: string;
  // Absent pour un bouton affiché avant que son écran existe (il ne fait alors rien).
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: SymbolViewProps['name'];
};

const variants = {
  primary: { background: Colors.lime, pressed: Colors.limePressed, text: Colors.onLime },
  secondary: { background: Colors.surfaceRaised, pressed: Colors.surfaceSunken, text: Colors.ink },
  danger: { background: Colors.dangerSoft, pressed: Colors.dangerSoft, text: Colors.danger },
} as const;

export function Button({ label, onPress, variant = 'primary', disabled = false, icon }: ButtonProps) {
  const colors = variants[variant];

  return (
    <Pressable
      role="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'secondary' && styles.outlined,
        { backgroundColor: pressed ? colors.pressed : colors.background },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {icon ? <SymbolView name={icon} tintColor={colors.text} size={20} /> : null}
      <AppText variant="bodyLg" color={colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing[6],
    flexDirection: 'row',
    gap: Spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlined: {
    borderWidth: 1,
    borderColor: Colors.lineStrong,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    opacity: 0.4,
  },
});
