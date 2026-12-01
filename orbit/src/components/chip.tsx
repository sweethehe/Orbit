import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { hitSlop, radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChipProps = {
  label: string;
  onPress: () => void;
  // Absent : puce d'action (« Netflix » des Populaires, « Nouveau tag »), annoncée comme un bouton.
  // Présent : un choix, annoncé comme un bouton radio coché ou non.
  selected?: boolean;
  dotColor?: string;
  small?: boolean;
  // Phrase lue par VoiceOver et TalkBack quand le libellé seul ne suffit pas (« Filtrer par Streaming »).
  a11yLabel?: string;
  // Appui long : modifier le tag. Proposé aussi comme action aux lecteurs d'écran, qui ne font pas d'appui long.
  onLongPress?: () => void;
  longPressLabel?: string;
  // Bordure en pointillés et icône : puce d'action (« + Nouveau tag »), pas un choix.
  dashed?: boolean;
  icon?: SymbolViewProps['name'];
  // Fond dessiné par la rangée (TagFilterRow) : le fond foncé glisse d'une puce à l'autre dessous.
  backgroundFromRow?: boolean;
};

export function Chip({
  label,
  onPress,
  selected,
  dotColor,
  small = false,
  a11yLabel,
  onLongPress,
  longPressLabel,
  dashed = false,
  icon,
  backgroundFromRow = false,
}: ChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      role={selected === undefined ? 'button' : 'radio'}
      aria-checked={selected}
      aria-label={a11yLabel}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityActions={onLongPress && longPressLabel ? [{ name: 'edit', label: longPressLabel }] : undefined}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'edit') onLongPress?.();
      }}
      hitSlop={small ? hitSlop.chipSmall : hitSlop.chip}
      style={({ pressed }) => [
        styles.chip,
        small && styles.small,
        dashed && styles.dashed,
        {
          borderColor: selected ? colors.ink : colors.lineStrong,
          backgroundColor: backgroundFromRow
            ? pressed
              ? colors.pressed
              : 'transparent'
            : selected
              ? colors.ink
              : pressed
                ? colors.surfaceSunken
                : colors.surfaceRaised,
        },
      ]}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      {icon ? <SymbolView name={icon} tintColor={colors.ink} size={14} /> : null}
      <AppText variant="label" color={selected ? colors.surface : colors.ink}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Hauteur minimale : avec un texte agrandi, la puce grandit au lieu de couper son libellé.
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  small: {
    minHeight: 36,
    paddingHorizontal: space[3],
  },
  dashed: {
    borderStyle: 'dashed',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
});
