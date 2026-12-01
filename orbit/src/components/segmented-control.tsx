import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { radius, size, space } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-large-text';
import { useTheme } from '@/hooks/use-theme';

// icon : facultative, devant le libellé (« Auto », « Clair », « Sombre » du profil).
type Option<T extends string> = { value: T; label: string; icon?: SymbolViewProps['name'] };

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
};

export function SegmentedControl<T extends string>({ options, value, onChange, label }: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  // Texte très agrandi : les options passent l'une sous l'autre, chacune sur toute la largeur
  // (« Sombre » était coupé dans son tiers de ligne).
  const large = useLargeText();

  return (
    <View
      role="radiogroup"
      aria-label={label}
      style={[styles.group, large && styles.stacked, { backgroundColor: colors.surfaceSunken }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            onPress={() => onChange(option.value)}
            style={[styles.option, large && styles.optionStacked, selected && { backgroundColor: colors.ink }]}>
            {option.icon ? (
              <SymbolView name={option.icon} tintColor={selected ? colors.surface : colors.inkMuted} size={16} />
            ) : null}
            <AppText variant="label" color={selected ? colors.surface : colors.inkMuted} style={styles.label}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: radius.pill,
  },
  stacked: {
    flexDirection: 'column',
    borderRadius: radius.lg,
  },
  option: {
    flex: 1,
    paddingHorizontal: space[2],
    flexDirection: 'row',
    gap: 6,
    minHeight: size.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
  // flex: 1 répartit la largeur d'une rangée ; l'une sous l'autre, chaque option prend la hauteur de son texte.
  optionStacked: {
    flex: 0,
    paddingVertical: space[2],
  },
});
