import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { fonts, motion, size, space, textScale } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Onglet actif : icône pleine sur iOS. Les symboles Material d'Android n'ont pas de variante pleine nommée.
const icons: Record<string, { outline: SymbolViewProps['name']; filled: SymbolViewProps['name'] }> = {
  index: {
    outline: { ios: 'rectangle.grid.1x2', android: 'view_agenda', web: 'view_agenda' },
    filled: { ios: 'rectangle.grid.1x2.fill', android: 'view_agenda', web: 'view_agenda' },
  },
  statistics: {
    outline: { ios: 'chart.pie', android: 'pie_chart', web: 'pie_chart' },
    filled: { ios: 'chart.pie.fill', android: 'pie_chart', web: 'pie_chart' },
  },
  profile: {
    outline: { ios: 'person', android: 'person', web: 'person' },
    filled: { ios: 'person.fill', android: 'person', web: 'person' },
  },
};

// Barre d'onglets de la maquette, donnée aux onglets d'Expo Router par la prop `tabBar`.
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme();

  return (
    // role="tablist" : la barre est présentée aux lecteurs d'écran comme un groupe d'onglets.
    <View
      role="tablist"
      style={[
        styles.bar,
        {
          minHeight: size.tabBar + insets.bottom,
          paddingBottom: insets.bottom,
          backgroundColor: colors.navBg,
          borderTopColor: colors.navLine,
        },
      ]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const label = descriptors[route.key].options.title ?? route.name;
        const color = focused ? colors.navActive : colors.navMuted;

        function onPress() {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        }

        return (
          <Pressable key={route.key} role="tab" aria-label={label} aria-selected={focused} onPress={onPress} style={styles.tab}>
            <TabIcon focused={focused} name={focused ? icons[route.name].filled : icons[route.name].outline} color={color} />
            {/* Plafonné, comme la barre d'onglets native d'iOS : trois libellés doivent tenir côte à côte
                (ils se chevauchaient avec le texte agrandi au maximum). Le lecteur d'écran lit le libellé entier. */}
            <AppText
              variant="caption"
              color={color}
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={textScale.standardMax}
              style={{ fontFamily: focused ? fonts.sansBold : fonts.sansMedium }}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

// L'icône qui devient active rebondit légèrement (300 ms). Avec « Réduire les animations »,
// Reanimated ne joue pas la séquence : l'icône change seulement de forme.
function TabIcon({ focused, name, color }: { focused: boolean; name: SymbolViewProps['name']; color: string }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (!focused) return;
    scale.value = withSequence(
      withTiming(motion.tabPopScale, { duration: motion.tabPop / 2 }),
      withTiming(1, { duration: motion.tabPop / 2 }),
    );
  }, [focused, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={style}>
      <SymbolView name={name} tintColor={color} size={22} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  tab: {
    flex: 1,
    paddingHorizontal: space[1],
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
});
