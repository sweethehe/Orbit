import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { radius, size } from '@/constants/theme';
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

  return (
    <View role="radiogroup" aria-label={label} style={[styles.group, { backgroundColor: colors.surfaceSunken }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            onPress={() => onChange(option.value)}
            style={[styles.option, selected && { backgroundColor: colors.ink }]}>
            {option.icon ? (
              <SymbolView name={option.icon} tintColor={selected ? colors.surface : colors.inkMuted} size={16} />
            ) : null}
            <AppText variant="label" color={selected ? colors.surface : colors.inkMuted}>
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
  option: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: size.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
