import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { motion, radius, size, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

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
};

export function Button({ label, onPress, variant = 'primary', disabled = false, icon, inRow = false }: ButtonProps) {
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
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        inRow && styles.inRow,
        current.border && { borderWidth: 1, borderColor: current.border },
        { backgroundColor: pressed ? current.pressed : current.background },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {icon ? <SymbolView name={icon} tintColor={current.text} size={20} /> : null}
      <AppText variant="bodyLg" color={current.text} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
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
});
