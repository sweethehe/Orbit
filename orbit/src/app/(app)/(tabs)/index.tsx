import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { HomeSkeleton } from '@/components/home-skeleton';
import { OrbitIllustration } from '@/components/orbit-illustration';
import { SubscriptionRow } from '@/components/subscription-row';
import { TotalCard } from '@/components/total-card';
import { fonts, motion, radius, shadow, size, space } from '@/constants/theme';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { useTheme } from '@/hooks/use-theme';
import { sortSubscriptions } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

type ListItem = { kind: 'row'; subscription: SubscriptionWithTag } | { kind: 'paused-header'; count: number };

export default function HomeScreen() {
  const { colors } = useTheme();
  const { subscriptions, isLoading, error, refresh } = useSubscriptions();
  const [refreshing, setRefreshing] = useState(false);
  const today = format(new Date(), 'EEEE d MMMM', { locale: fr });
  const openForm = () => router.push('/subscription-form');

  // Les abonnements en pause sont regroupés en bas, sous un intertitre qui n'apparaît que s'il y en a.
  const sorted = sortSubscriptions(subscriptions);
  const pausedCount = sorted.filter((sub) => sub.is_paused).length;
  const items: ListItem[] = [];
  for (const subscription of sorted) {
    if (subscription.is_paused && !items.some((item) => item.kind === 'paused-header')) {
      items.push({ kind: 'paused-header', count: pausedCount });
    }
    items.push({ kind: 'row', subscription });
  }

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  const header = (
    <View style={styles.titleBlock}>
      <AppText variant="label" color={colors.inkMuted}>
        {today.charAt(0).toUpperCase() + today.slice(1)}
      </AppText>
      <AppText variant="titleLg" role="heading">
        Mes abonnements
      </AppText>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.surface }]}>
      {isLoading ? (
        <View style={styles.padded}>
          {header}
          <HomeSkeleton />
        </View>
      ) : error ? (
        <View style={styles.padded}>
          {header}
          <View role="alert" style={styles.centered}>
            <AppText variant="titleMd" style={styles.centeredText}>
              {error}
            </AppText>
            <AppText color={colors.inkMuted} style={styles.centeredText}>
              Vérifie ta connexion internet, puis réessaie.
            </AppText>
            <Button label="Réessayer" onPress={refresh} />
          </View>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => (item.kind === 'row' ? item.subscription.id : 'paused-header')}
          renderItem={({ item }) =>
            item.kind === 'row' ? (
              <SubscriptionRow subscription={item.subscription} />
            ) : (
              <AppText variant="label" color={colors.inkMuted} role="heading" style={styles.pausedHeader}>
                {`Abonnements en pause (${item.count})`}
              </AppText>
            )
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.inkMuted} />}
          ListHeaderComponent={
            <View style={styles.header}>
              {header}
              <TotalCard subscriptions={subscriptions} />
              {subscriptions.length > 0 ? (
                <View style={styles.sectionTitle}>
                  <AppText variant="titleMd">Prochains prélèvements</AppText>
                  <AppText variant="caption" color={colors.inkMuted}>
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
              <AppText color={colors.inkMuted} style={[styles.centeredText, styles.emptyText]}>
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
        style={({ pressed }) => [
          styles.fab,
          shadow.fab,
          { backgroundColor: pressed ? colors.limePressed : colors.lime },
          pressed && styles.fabPressed,
        ]}>
        <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} tintColor={colors.onLime} size={26} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  padded: {
    flex: 1,
    paddingHorizontal: space[5],
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
    paddingHorizontal: space[6],
    paddingBottom: space[8],
  },
  centeredText: {
    textAlign: 'center',
  },
  list: {
    gap: space[3],
    paddingHorizontal: space[5],
    // Laisse le bouton « + » flotter sans cacher la dernière ligne.
    paddingBottom: size.listBottom,
  },
  header: {
    gap: space[3],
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
    marginTop: space[2],
  },
  pausedHeader: {
    marginTop: space[3],
    marginHorizontal: space[1],
    fontFamily: fonts.sansBold,
    textTransform: 'uppercase',
    letterSpacing: 0.78,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: space[3],
  },
  emptyTitle: {
    marginTop: space[4],
    marginBottom: space[2],
  },
  emptyText: {
    maxWidth: 290,
    marginBottom: space[5],
  },
  fab: {
    position: 'absolute',
    right: space[6],
    bottom: space[4],
    width: size.fab,
    height: size.fab,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPressed: {
    transform: [{ scale: motion.pressScale }],
  },
});
