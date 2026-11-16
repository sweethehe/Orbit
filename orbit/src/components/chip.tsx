import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { hitSlop, radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  dotColor?: string;
  small?: boolean;
  // Phrase lue par VoiceOver et TalkBack quand le libellé seul ne suffit pas (« Filtrer par Streaming »).
  a11yLabel?: string;
};

export function Chip({ label, onPress, selected = false, dotColor, small = false, a11yLabel }: ChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      aria-label={a11yLabel}
      onPress={onPress}
      hitSlop={small ? hitSlop.chipSmall : hitSlop.chip}
      style={({ pressed }) => [
        styles.chip,
        small && styles.small,
        {
          borderColor: selected ? colors.ink : colors.lineStrong,
          backgroundColor: selected ? colors.ink : pressed ? colors.surfaceSunken : colors.surfaceRaised,
        },
      ]}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <AppText variant="label" color={selected ? colors.surface : colors.ink}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  small: {
    height: 36,
    paddingHorizontal: space[3],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
});
