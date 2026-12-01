import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, type LayoutRectangle } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { Chip } from '@/components/chip';
import { motion, radius, space, tagColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Tag } from '@/types/database';

type TagFilterRowProps = {
  tags: Tag[];
  activeTagId: string | null;
  onSelect: (tagId: string | null) => void;
  onLongPress: (tag: Tag) => void;
};

const ALL = 'all';

// Rangée des filtres de l'accueil. Le fond foncé du tag actif glisse d'une puce à l'autre (200 ms).
// Trois couches : les fonds blancs des puces, le fond foncé qui glisse, puis les puces elles-mêmes
// (contour et texte, sans fond) : le fond foncé passe sous le texte et au-dessus des fonds blancs.
export function TagFilterRow({ tags, activeTagId, onSelect, onLongPress }: TagFilterRowProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  // Place et largeur de chaque puce dans la rangée, mesurées à l'affichage.
  const [layouts, setLayouts] = useState<Record<string, LayoutRectangle>>({});
  const activeKey = activeTagId ?? ALL;
  const target = layouts[activeKey];

  const left = useSharedValue(0);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!target) return;
    // Première mesure : le fond se pose sans glisser. Ensuite, il glisse ; avec « Réduire les
    // animations », il se pose sur la nouvelle puce et apparaît en fondu.
    const firstTime = width.value === 0;
    height.value = target.height;
    if (firstTime || reduced) {
      left.value = target.x;
      width.value = target.width;
      opacity.value = 0;
      opacity.value = withTiming(1, { duration: firstTime ? 0 : motion.tagSlide, reduceMotion: ReduceMotion.Never });
      return;
    }
    left.value = withTiming(target.x, { duration: motion.tagSlide });
    width.value = withTiming(target.width, { duration: motion.tagSlide });
  }, [target, reduced, left, width, height, opacity]);

  const indicatorStyle = useAnimatedStyle(() => ({
    left: left.value,
    width: width.value,
    height: height.value,
    opacity: opacity.value,
  }));

  function measure(key: string, layout: LayoutRectangle) {
    setLayouts((current) => ({ ...current, [key]: layout }));
  }

  const chips = [{ key: ALL, tag: null as Tag | null }, ...tags.map((tag) => ({ key: tag.id, tag }))];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      role="radiogroup"
      aria-label="Filtrer par tag"
      style={styles.row}
      contentContainerStyle={styles.content}>
      {chips.map(({ key }) =>
        layouts[key] ? (
          <View
            key={`background-${key}`}
            style={[
              styles.background,
              { left: layouts[key].x, width: layouts[key].width, height: layouts[key].height, backgroundColor: colors.surfaceRaised },
            ]}
          />
        ) : null,
      )}
      <Animated.View style={[styles.background, { backgroundColor: colors.ink }, indicatorStyle]} />
      {chips.map(({ key, tag }) => (
        <View key={key} onLayout={(event) => measure(key, event.nativeEvent.layout)}>
          {tag ? (
            <Chip
              label={tag.name}
              a11yLabel={`Filtrer par ${tag.name}`}
              dotColor={tagColor(tag.color)}
              selected={activeKey === key}
              onPress={() => onSelect(tag.id)}
              onLongPress={() => onLongPress(tag)}
              longPressLabel="Modifier le tag"
              backgroundFromRow
            />
          ) : (
            <Chip
              label="Tous"
              a11yLabel="Tous les abonnements"
              selected={activeKey === ALL}
              onPress={() => onSelect(null)}
              backgroundFromRow
            />
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    marginHorizontal: -space[5],
  },
  content: {
    gap: space[2],
    paddingHorizontal: space[5],
    paddingVertical: 2,
  },
  // Même place, même taille et même forme que la puce mesurée (40 points de haut, plus si le texte est agrandi).
  background: {
    position: 'absolute',
    top: 2,
    borderRadius: radius.pill,
  },
});
