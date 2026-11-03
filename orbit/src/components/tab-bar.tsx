import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { fonts, size } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const icons: Record<string, SymbolViewProps['name']> = {
  index: { ios: 'rectangle.grid.1x2', android: 'view_agenda', web: 'view_agenda' },
  statistics: { ios: 'chart.pie', android: 'pie_chart', web: 'pie_chart' },
  profile: { ios: 'person', android: 'person', web: 'person' },
};

// Barre d'onglets de la maquette, donnée aux onglets d'Expo Router par la prop `tabBar`.
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.bar,
        {
          height: size.tabBar + insets.bottom,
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
            <SymbolView name={icons[route.name]} tintColor={color} size={22} />
            <AppText variant="caption" color={color} style={{ fontFamily: focused ? fonts.sansBold : fonts.sansMedium }}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
});
