import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { HomeSkeleton } from '@/components/home-skeleton';
import { LoadFailure, OfflineBanner } from '@/components/load-failure';
import { OrbitIllustration } from '@/components/orbit-illustration';
import { SearchField } from '@/components/search-field';
import { SwipeableRow } from '@/components/swipeable-row';
import { TagFilterRow } from '@/components/tag-filter-row';
import { TagSheet } from '@/components/tag-sheet';
import { ToastHost, useToast } from '@/components/toast';
import { TotalCard } from '@/components/total-card';
import { fonts, motion, radius, shadow, size, space, tagColor } from '@/constants/theme';
import { useLock } from '@/hooks/use-lock';
import { useProfile } from '@/hooks/use-profile';
import { useSplashPlaying } from '@/hooks/use-splash';
import { useSubscriptionActions } from '@/hooks/use-subscription-actions';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { useTheme } from '@/hooks/use-theme';
import { fadeOut, riseIn, rowLayout } from '@/lib/animations';
import { formatEuro, monthlySavings, sortSubscriptions } from '@/lib/billing';
import { filterSubscriptions } from '@/lib/search';
import type { SubscriptionWithTag } from '@/lib/subscriptions';
import { deleteConfirmation } from '@/lib/toast-messages';
import type { Tag } from '@/types/database';

// Gardé sur le téléphone : l'aide au geste de glissement n'est montrée qu'une fois.
const SWIPE_HINT_KEY = 'orbit.swipeHintSeen';

type ListItem = { kind: 'row'; subscription: SubscriptionWithTag } | { kind: 'paused-header'; count: number };

export default function HomeScreen() {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const { subscriptions, tags, view, offlineBanner, refresh } = useSubscriptions();
  const [refreshing, setRefreshing] = useState(false);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  // Tag ouvert par un appui long dans la feuille « Modifier le tag ».
  const [editedTag, setEditedTag] = useState<Tag | null>(null);
  const { toast, height: toastHeight } = useToast();
  const { togglePause, remove, loadExamples } = useSubscriptionActions();
  const { budget } = useProfile();
  // L'accueil se charge sous le splash et sous l'écran verrouillé : les lignes n'arrivent dans la liste
  // qu'une fois l'accueil visible, sinon leur cascade se jouerait sans qu'on la voie.
  const splashPlaying = useSplashPlaying();
  const { locked } = useLock();
  const hidden = splashPlaying || locked;
  // Abonnement dont la suppression attend la confirmation (« Supprimer Netflix ? »).
  const [pendingDelete, setPendingDelete] = useState<SubscriptionWithTag | null>(null);
  // La ligne ouverte en ce moment : en ouvrir une autre referme celle-ci.
  const openRow = useRef<SwipeableMethods | null>(null);
  // null tant que la préférence n'est pas lue ; true si l'aide a déjà été vue.
  const [hintSeen, setHintSeen] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(SWIPE_HINT_KEY).then((value) => setHintSeen(value === 'true'));
  }, []);

  const finishHint = useCallback(() => {
    setHintSeen(true);
    AsyncStorage.setItem(SWIPE_HINT_KEY, 'true');
  }, []);

  function handleRowOpen(methods: SwipeableMethods) {
    if (openRow.current && openRow.current !== methods) openRow.current.close();
    openRow.current = methods;
  }
  // Calculées sur tous les abonnements, comme le total : le filtre ne les change pas.
  const savings = monthlySavings(subscriptions);
  const today = format(new Date(), 'EEEE d MMMM', { locale: fr });
  // Le « + » tourne de 45° pendant que le formulaire monte, et revient au retour sur l'accueil.
  // Avec « Réduire les animations », il ne tourne pas.
  const fabTurn = useSharedValue(0);
  useFocusEffect(
    useCallback(() => {
      fabTurn.set(withTiming(0, { duration: motion.fabTurn }));
    }, [fabTurn]),
  );
  const fabIconStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${fabTurn.get()}deg` }] }));
  function openForm() {
    if (!reduced) fabTurn.set(withTiming(45, { duration: motion.fabTurn }));
    router.push('/subscription-form');
  }

  // Un tag supprimé entre-temps ne filtre plus rien : on revient à « Tous ».
  const activeTag = tags.find((tag) => tag.id === tagFilter) ?? null;
  // Le filtre et la recherche ne touchent que la liste : le total et l'anneau gardent tous les abonnements.
  const visible = filterSubscriptions(sortSubscriptions(subscriptions), activeTag?.id ?? null, query);
  // Les abonnements en pause sont regroupés en bas, sous un intertitre qui n'apparaît que s'il y en a.
  const pausedCount = visible.filter((sub) => sub.is_paused).length;
  const items: ListItem[] = [];
  for (const subscription of visible) {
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
      {view === 'loading' ? (
        <View style={styles.padded}>
          {header}
          <HomeSkeleton />
        </View>
      ) : view === 'offline' || view === 'error' ? (
        <View style={styles.padded}>
          {header}
          <LoadFailure offline={view === 'offline'} onRetry={refresh} />
        </View>
      ) : (
        <Animated.FlatList
          data={hidden ? [] : items}
          keyExtractor={(item) => (item.kind === 'row' ? item.subscription.id : 'paused-header')}
          // Une ligne mise en pause glisse vers « Abonnements en pause » ; les voisines d'une ligne
          // ajoutée ou supprimée se décalent en glissant.
          itemLayoutAnimation={rowLayout(reduced)}
          renderItem={({ item, index }) => (
            // Cascade : fondu et montée de 8 points, 40 ms d'écart, sur les 8 premières lignes. Une ligne
            // ajoutée (ou rendue par « Annuler ») entre de la même façon ; une ligne supprimée s'efface.
            <Animated.View
              entering={riseIn(reduced, motion.row, index < motion.rowStaggerMax ? index * motion.rowStagger : 0)}
              exiting={fadeOut(motion.row)}>
              {item.kind === 'row' ? (
                <SwipeableRow
                  subscription={item.subscription}
                  onPress={() => router.navigate({ pathname: '/subscription/[id]', params: { id: item.subscription.id } })}
                  onTogglePause={() => togglePause(item.subscription)}
                  onDelete={() => setPendingDelete(item.subscription)}
                  onOpen={handleRowOpen}
                  // Au premier abonnement ajouté, la ligne montre une fois le geste de glissement.
                  hint={hintSeen === false && subscriptions.length === 1}
                  onHintDone={finishHint}
                />
              ) : (
                <AppText variant="label" color={colors.inkMuted} role="heading" style={styles.pausedHeader}>
                  {`Abonnements en pause (${item.count})`}
                </AppText>
              )}
            </Animated.View>
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.inkMuted} />}
          ListHeaderComponent={
            <View style={styles.header}>
              {header}
              {offlineBanner ? <OfflineBanner /> : null}
              <TotalCard subscriptions={subscriptions} budget={budget} onSetBudget={() => router.navigate('/profile')} />
              {savings > 0 ? (
                <View style={[styles.savings, { backgroundColor: colors.limeSoft }]}>
                  <SymbolView name={{ ios: 'banknote', android: 'savings', web: 'savings' }} tintColor={colors.limeInk} size={18} />
                  <AppText variant="label" color={colors.limeInk} style={styles.savingsText}>
                    {'Tu économises '}
                    <AppText variant="label" color={colors.limeInk} style={styles.savingsAmount}>
                      {formatEuro(savings)}
                    </AppText>
                    {' par mois grâce à tes pauses'}
                  </AppText>
                </View>
              ) : null}
              {subscriptions.length > 0 ? (
                <View style={styles.search}>
                  <SearchField value={query} onChangeText={setQuery} />
                </View>
              ) : null}
              {tags.length > 0 ? (
                <TagFilterRow tags={tags} activeTagId={activeTag?.id ?? null} onSelect={setTagFilter} onLongPress={setEditedTag} />
              ) : null}
              {subscriptions.length > 0 ? (
                <View style={styles.sectionTitle}>
                  <AppText variant="titleMd" role="heading">
                    Prochains prélèvements
                  </AppText>
                  <AppText variant="caption" color={colors.inkMuted}>
                    par date
                  </AppText>
                </View>
              ) : null}
            </View>
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          // Faire défiler la liste referme la ligne ouverte.
          onScrollBeginDrag={() => openRow.current?.close()}
          ListEmptyComponent={
            subscriptions.length > 0 ? (
              query.trim() ? (
                <View style={styles.noResult}>
                  <View style={[styles.bubble, { backgroundColor: colors.bubble }]}>
                    <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={colors.inkMuted} size={30} />
                  </View>
                  <AppText variant="titleMd" role="heading" style={styles.centeredText}>
                    {`Aucun abonnement pour “ ${query.trim()} ”`}
                  </AppText>
                  <AppText color={colors.inkMuted} style={styles.centeredText}>
                    Vérifie l’orthographe ou essaie un autre nom.
                  </AppText>
                  <View style={styles.noResultAction}>
                    <Button label="Effacer la recherche" variant="secondary" onPress={() => setQuery('')} />
                  </View>
                </View>
              ) : (
                <View style={styles.noResult}>
                  <View style={[styles.bubble, { backgroundColor: colors.bubble }]}>
                    <View style={[styles.bubbleDot, { backgroundColor: tagColor(activeTag?.color) }]} />
                  </View>
                  <AppText variant="titleMd" role="heading" style={styles.centeredText}>
                    {`Aucun abonnement dans ${activeTag?.name ?? ''}`}
                  </AppText>
                  <AppText color={colors.inkMuted} style={styles.centeredText}>
                    Tu n’as encore rangé aucun abonnement dans ce tag.
                  </AppText>
                  <View style={styles.noResultAction}>
                    <Button label="Voir tous" variant="secondary" onPress={() => setTagFilter(null)} />
                  </View>
                </View>
              )
            ) : (
              <View style={styles.empty}>
                <OrbitIllustration />
                <AppText variant="titleMd" role="heading" style={styles.emptyTitle}>
                  Rien en orbite pour l’instant
                </AppText>
                <AppText color={colors.inkMuted} style={[styles.centeredText, styles.emptyText]}>
                  Ajoute ton premier abonnement : Orbit calcule ton total et te prévient avant chaque prélèvement.
                </AppText>
                <View style={styles.emptyActions}>
                  <Button
                    label="Ajouter un abonnement"
                    icon={{ ios: 'plus', android: 'add', web: 'add' }}
                    onPress={openForm}
                  />
                  <Button label="Essayer avec des exemples" variant="secondary" onPress={() => loadExamples(tags, subscriptions)} />
                </View>
              </View>
            )
          }
        />
      )}

      <Pressable
        role="button"
        aria-label="Ajouter un abonnement"
        onPress={openForm}
        style={({ pressed }) => [
          styles.fab,
          // Le « + » remonte au-dessus du toast pour ne pas le cacher (maquette), de toute sa hauteur.
          toast && { bottom: space[4] + toastHeight + space[3] },
          shadow.fab,
          { backgroundColor: pressed ? colors.limePressed : colors.lime },
          pressed && styles.fabPressed,
        ]}>
        <Animated.View style={fabIconStyle}>
          <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} tintColor={colors.onLime} size={26} />
        </Animated.View>
      </Pressable>

      <ToastHost bottom={space[3]} />

      {/* Fenêtre posée par-dessus tout l'écran, barre d'onglets comprise. */}
      <Modal visible={pendingDelete !== null} transparent animationType="fade" onRequestClose={() => setPendingDelete(null)}>
        {pendingDelete ? (
          <ConfirmDialog
            {...deleteConfirmation(pendingDelete)}
            confirmLabel="Supprimer"
            onCancel={() => setPendingDelete(null)}
            onConfirm={() => {
              remove(pendingDelete);
              setPendingDelete(null);
            }}
          />
        ) : null}
      </Modal>

      {editedTag ? (
        <TagSheet
          tag={editedTag}
          tags={tags}
          usage={subscriptions.filter((sub) => sub.tag_id === editedTag.id).length}
          onClose={() => setEditedTag(null)}
          onSaved={() => {
            setEditedTag(null);
            refresh();
          }}
          onDeleted={() => {
            setEditedTag(null);
            refresh();
          }}
        />
      ) : null}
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
  // flexWrap : avec un texte agrandi, « par date » passe sous le titre au lieu de le pousser hors de l'écran.
  sectionTitle: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: space[3],
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space[2],
  },
  // Écarte la recherche de la carte du total et de la rangée des tags (12 + 8 = 20 points de chaque côté).
  search: {
    marginVertical: space[2],
  },
  savings: {
    minHeight: size.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
  },
  savingsText: {
    flex: 1,
  },
  savingsAmount: {
    fontFamily: fonts.displayBold,
  },
  noResult: {
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
    paddingHorizontal: space[6],
  },
  noResultAction: {
    marginTop: space[3],
  },
  bubble: {
    width: size.emptyBubble,
    height: size.emptyBubble,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleDot: {
    width: 18,
    height: 18,
    borderRadius: radius.pill,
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
  emptyActions: {
    alignSelf: 'stretch',
    gap: space[3],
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
