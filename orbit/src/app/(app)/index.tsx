import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { OrbitIllustration } from '@/components/orbit-illustration';
import { SubscriptionRow } from '@/components/subscription-row';
import { TAB_BAR_HEIGHT, TabBar } from '@/components/tab-bar';
import { TotalCard } from '@/components/total-card';
import { Colors, Radius, Shadows, Spacing } from '@/constants/theme';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { sortSubscriptions } from '@/lib/billing';

export default function HomeScreen() {
  const { subscriptions, isLoading, error, refresh } = useSubscriptions();
  const insets = useSafeAreaInsets();
  const today = format(new Date(), 'EEEE d MMMM', { locale: fr });
  const bottomSpace = TAB_BAR_HEIGHT + insets.bottom;
  const openForm = () => router.push('/subscription-form');

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.ink} />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <AppText color={Colors.danger} style={styles.centeredText}>
            {error}
          </AppText>
          <Button label="Réessayer" variant="secondary" onPress={refresh} />
        </View>
      ) : (
        <FlatList
          data={sortSubscriptions(subscriptions)}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <SubscriptionRow subscription={item} />}
          contentContainerStyle={[styles.list, { paddingBottom: bottomSpace + 108 }]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.titleBlock}>
                <AppText variant="label" color={Colors.inkMuted}>
                  {today.charAt(0).toUpperCase() + today.slice(1)}
                </AppText>
                <AppText variant="titleLg">Mes abonnements</AppText>
              </View>
              <TotalCard subscriptions={subscriptions} />
              {subscriptions.length > 0 ? (
                <View style={styles.sectionTitle}>
                  <AppText variant="titleMd">Prochains prélèvements</AppText>
                  <AppText variant="caption" color={Colors.inkMuted}>
                    par date
                  </AppText>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <OrbitIllustration />
              <AppText variant="titleMd" style={styles.emptyTitle}>
                Rien en orbite pour l’instant
              </AppText>
              <AppText color={Colors.inkMuted} style={[styles.centeredText, styles.emptyText]}>
                Ajoute ton premier abonnement : Orbit calcule ton total et te prévient avant chaque prélèvement.
              </AppText>
              <Button
                label="Ajouter un abonnement"
                icon={{ ios: 'plus', android: 'add', web: 'add' }}
                onPress={openForm}
              />
            </View>
          }
        />
      )}

      <Pressable
        role="button"
        aria-label="Ajouter un abonnement"
        onPress={openForm}
        style={({ pressed }) => [styles.fab, { bottom: bottomSpace + 16 }, pressed && styles.fabPressed]}>
        <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} tintColor={Colors.onLime} size={26} />
      </Pressable>

      <TabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[4],
    paddingHorizontal: Spacing[5],
  },
  centeredText: {
    textAlign: 'center',
  },
  list: {
    gap: Spacing[3],
    paddingHorizontal: Spacing[5],
  },
  header: {
    gap: Spacing[3],
  },
  titleBlock: {
    minHeight: 60,
    justifyContent: 'center',
    gap: 2,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: Spacing[2],
  },
  empty: {
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: Spacing[3],
  },
  emptyTitle: {
    marginTop: Spacing[4],
    marginBottom: Spacing[2],
  },
  emptyText: {
    maxWidth: 290,
    marginBottom: Spacing[5],
  },
  fab: {
    position: 'absolute',
    right: Spacing[6],
    width: 60,
    height: 60,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.lime,
    boxShadow: Shadows.fab,
  },
  fabPressed: {
    backgroundColor: Colors.limePressed,
    transform: [{ scale: 0.97 }],
  },
});
