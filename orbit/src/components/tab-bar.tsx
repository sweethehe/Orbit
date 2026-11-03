import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Colors, Fonts } from '@/constants/theme';

export const TAB_BAR_HEIGHT = 56;

type Tab = {
  label: string;
  icon: SymbolViewProps['name'];
  active?: boolean;
  onPress?: () => void;
};

// Barre du bas des maquettes. Seul l'accueil l'affiche ; « Statistiques » est hors V1 et ne fait rien.
const tabs: Tab[] = [
  { label: 'Abonnements', icon: { ios: 'rectangle.grid.1x2', android: 'view_agenda', web: 'view_agenda' }, active: true },
  { label: 'Statistiques', icon: { ios: 'chart.pie', android: 'pie_chart', web: 'pie_chart' } },
  { label: 'Profil', icon: { ios: 'person', android: 'person', web: 'person' }, onPress: () => router.push('/profile') },
];

export function TabBar() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]}>
      {tabs.map((tab) => {
        const color = tab.active ? Colors.ink : Colors.inkMuted;
        return (
          <Pressable
            key={tab.label}
            role="tab"
            aria-label={tab.label}
            aria-selected={tab.active}
            onPress={tab.onPress}
            style={styles.tab}>
            <SymbolView name={tab.icon} tintColor={color} size={22} />
            <AppText
              variant="caption"
              color={color}
              style={{ fontFamily: tab.active ? Fonts.sansBold : Fonts.sansMedium }}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: Colors.surfaceRaised,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
});
