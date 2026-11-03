import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { OrbitIllustration } from '@/components/orbit-illustration';
import { space } from '@/constants/theme';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { useTheme } from '@/hooks/use-theme';

// Pour l'instant, seul l'état vide de F8 est en place ; les statistiques arrivent à l'étape 13.
export default function StatisticsScreen() {
  const { colors } = useTheme();
  const { subscriptions, isLoading } = useSubscriptions();

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.surface }]}>
      <View style={styles.titleBlock}>
        <AppText variant="titleLg" role="heading">
          Statistiques
        </AppText>
      </View>

      {!isLoading && subscriptions.length === 0 ? (
        <View style={styles.empty}>
          <OrbitIllustration />
          <AppText variant="titleMd" style={styles.emptyTitle}>
            Pas encore de statistiques
          </AppText>
          <AppText color={colors.inkMuted} style={styles.emptyText}>
            Ajoute un abonnement pour voir où part ton argent, catégorie par catégorie.
          </AppText>
          <Button
            label="Ajouter un abonnement"
            icon={{ ios: 'plus', android: 'add', web: 'add' }}
            onPress={() => router.push('/subscription-form')}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: space[5],
  },
  titleBlock: {
    minHeight: 60,
    justifyContent: 'center',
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
    textAlign: 'center',
  },
});
