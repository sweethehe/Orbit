import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Colors, Radius, Spacing } from '@/constants/theme';

type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  dotColor?: string;
  small?: boolean;
};

export function Chip({ label, onPress, selected = false, dotColor, small = false }: ChipProps) {
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        small && styles.small,
        selected ? styles.selected : pressed && styles.pressed,
      ]}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <AppText variant="label" color={selected ? Colors.surface : Colors.ink}>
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
    gap: Spacing[2],
    paddingHorizontal: Spacing[4],
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.lineStrong,
    backgroundColor: Colors.surfaceRaised,
  },
  small: {
    height: 36,
    paddingHorizontal: Spacing[3],
  },
  selected: {
    backgroundColor: Colors.ink,
    borderColor: Colors.ink,
  },
  pressed: {
    backgroundColor: Colors.surfaceSunken,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
  },
});
