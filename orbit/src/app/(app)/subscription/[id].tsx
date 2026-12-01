import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { LoadFailure, OfflineBanner } from '@/components/load-failure';
import { SubscriptionIcon } from '@/components/subscription-icon';
import { ToastHost } from '@/components/toast';
import { fonts, radius, size, space, tagColor, textScale } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-large-text';
import { useOnReconnect } from '@/hooks/use-network';
import { useProfile } from '@/hooks/use-profile';
import { useReminders } from '@/hooks/use-reminders';
import { useSubscriptionActions } from '@/hooks/use-subscription-actions';
import { useTheme } from '@/hooks/use-theme';
import {
  annualCost,
  budgetShare,
  countdown,
  daysUntil,
  formatEuro,
  monthlyCost,
  reminder,
  trialProgress,
  upcomingBillingDates,
} from '@/lib/billing';
import { loadView } from '@/lib/network';
import { remindersLabel } from '@/lib/reminders';
import { fetchSubscription, onSubscriptionsChange, type SubscriptionWithTag } from '@/lib/subscriptions';
import { deleteConfirmation } from '@/lib/toast-messages';

// « jeudi 12 novembre » → « Jeudi 12 novembre ».
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const plural = (count: number, one: string, many: string) => `${count} ${count > 1 ? many : one}`;

export default function SubscriptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { budget } = useProfile();
  const reminders = useReminders();
  const [subscription, setSubscription] = useState<SubscriptionWithTag | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { togglePause, remove } = useSubscriptionActions();
  const large = useLargeText();
  // Hauteur réelle du pied (plus grande avec un texte agrandi) : la fin de la fiche et le toast restent au-dessus.
  const [footerHeight, setFooterHeight] = useState<number>(size.field + space[3] + space[2]);

  // Pas de vérification du réseau ici, pour la même raison que dans useSubscriptions.
  const load = useCallback(async () => {
    try {
      const found = await fetchSubscription(id);
      // Abonnement introuvable : il vient d'être supprimé (d'ici ou d'ailleurs), on revient à la liste.
      if (!found) {
        router.back();
        return;
      }
      setSubscription(found);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  // Rechargé à chaque retour sur l'écran, pour refléter une modification faite ailleurs.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Recharge aussi après une pause, une reprise ou un « Annuler » de toast.
  useEffect(() => onSubscriptionsChange(load), [load]);

  const offline = useOnReconnect(load);
  const { view, banner } = loadView({ loaded: subscription !== null, failed, offline });

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    await action();
    setBusy(false);
  }

  const topBar = (
    <View style={styles.topBar}>
      <Pressable
        role="button"
        aria-label="Retour"
        onPress={() => router.back()}
        style={[styles.round, { backgroundColor: colors.surfaceRaised, borderColor: colors.line }]}>
        <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} tintColor={colors.ink} size={18} />
      </Pressable>
      {subscription ? (
        <Pressable
          role="button"
          onPress={() => router.navigate({ pathname: '/subscription-form', params: { id: subscription.id } })}
          style={({ pressed }) => [
            styles.edit,
            { backgroundColor: pressed ? colors.surfaceSunken : colors.surfaceRaised, borderColor: colors.line },
          ]}>
          <SymbolView name={{ ios: 'pencil', android: 'edit', web: 'edit' }} tintColor={colors.ink} size={14} />
          <AppText variant="label" style={styles.bold}>
            Modifier
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );

  if (!subscription) {
    return (
      <SafeAreaView edges={['top']} style={[styles.screen, styles.padded, { backgroundColor: colors.surface }]}>
        {topBar}
        {view === 'offline' || view === 'error' ? <LoadFailure offline={view === 'offline'} onRetry={load} /> : null}
      </SafeAreaView>
    );
  }

  const sub = subscription;
  const tagColorId = sub.tag?.color ?? null;
  const yearly = sub.billing_cycle === 'yearly';
  const unit = yearly ? '/ an' : '/ mois';
  const r = reminder(sub);
  const dues = upcomingBillingDates(sub, 3);
  const days = daysUntil(dues[0]);
  // En essai jusqu'au jour de fin inclus, comme le rappel de la liste (« Fin aujourd'hui »).
  const trial = r.trial;
  const share = budgetShare(monthlyCost(sub), budget);
  const nextLabel = trial ? 'Fin de l’essai' : sub.is_paused ? 'Échéance si tu le reprends' : 'Prochain prélèvement';
  const nextLong = capitalize(format(dues[0], 'EEEE d MMMM', { locale: fr }));
  const dueLabel = (date: Date) =>
    capitalize(format(date, yearly ? 'd MMMM yyyy' : 'EEEE d MMMM', { locale: fr }));
  const canManage = Boolean(sub.manage_url);
  const openManage = () => {
    if (sub.manage_url) WebBrowser.openBrowserAsync(sub.manage_url);
  };

  // Boutons du bas (maquette) : un essai ne se met pas en pause, il propose « Gérer ou résilier ».
  const actions: { key: string; label: string; variant: 'primary' | 'secondary' | 'danger'; icon?: SymbolViewProps['name']; onPress?: () => void }[] = [];
  const pauseOrResume = () => run(() => togglePause(sub));
  // « Supprimer » demande d'abord confirmation ; après la suppression, le rechargement automatique
  // ne trouve plus l'abonnement et ramène à la liste, où le toast propose encore « Annuler ».
  const confirmation = deleteConfirmation(sub);
  const deleteAndLeave = () => {
    setConfirmingDelete(false);
    run(() => remove(sub));
  };
  if (sub.is_paused) actions.push({ key: 'resume', label: 'Reprendre', variant: 'primary', icon: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }, onPress: pauseOrResume });
  else if (!trial) actions.push({ key: 'pause', label: 'Mettre en pause', variant: 'secondary', icon: { ios: 'pause', android: 'pause', web: 'pause' }, onPress: pauseOrResume });
  else if (canManage) actions.push({ key: 'manage', label: 'Gérer ou résilier', variant: 'primary', icon: { ios: 'arrow.up.right.square', android: 'open_in_new', web: 'open_in_new' }, onPress: openManage });
  actions.push({ key: 'delete', label: 'Supprimer', variant: 'danger', onPress: () => setConfirmingDelete(true) });

  return (
    <View style={[styles.screen, { backgroundColor: colors.surface }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: footerHeight + space[6] }]}
        showsVerticalScrollIndicator={false}>
        {topBar}
        {banner ? <OfflineBanner /> : null}

        <View
          accessible
          aria-label={`${nextLabel} : ${nextLong}, ${countdown(days)}`}
          style={[styles.heroLime, { backgroundColor: colors.heroBg }]}>
          <View style={styles.heroText}>
            <AppText variant="overline" color={colors.heroInk} style={styles.muted}>
              {nextLabel}
            </AppText>
            <AppText style={[styles.heroDate, { color: colors.heroInk }]}>{nextLong}</AppText>
          </View>
          <View style={[styles.countdown, { backgroundColor: colors.night }]}>
            <AppText style={[styles.countdownText, { color: colors.lime }]}>{countdown(days)}</AppText>
          </View>
        </View>

        <View style={[styles.heroNight, { backgroundColor: colors.night }]}>
          <View style={styles.identity}>
            <SubscriptionIcon name={sub.name} website={sub.website} tagColorId={tagColorId} large />
            <View style={styles.identityText}>
              <AppText role="heading" style={[styles.name, { color: colors.onNight }]}>
                {sub.name}
              </AppText>
              <View style={styles.meta}>
                <View style={[styles.dot, { backgroundColor: tagColor(tagColorId), borderColor: colors.nightLine }]} />
                <AppText variant="label" color={colors.onNightMuted}>
                  {`${sub.tag?.name ?? 'Sans tag'} · ${yearly ? 'Annuel' : 'Mensuel'}`}
                </AppText>
              </View>
            </View>
          </View>
          <View accessible aria-label={`${formatEuro(sub.price)} ${yearly ? 'par an' : 'par mois'}`} style={styles.amountRow}>
            <AppText style={[styles.amount, { color: colors.onNight }]} maxFontSizeMultiplier={textScale.standardMax}>
              {formatEuro(sub.price)}
            </AppText>
            <AppText color={colors.onNightMuted}>{unit}</AppText>
          </View>
        </View>

        {sub.is_paused ? (
          <View role="alert" style={[styles.banner, { backgroundColor: colors.limeSoft }]}>
            <SymbolView name={{ ios: 'pause.circle', android: 'pause_circle', web: 'pause_circle' }} tintColor={colors.limeInk} size={18} />
            <AppText variant="label" color={colors.limeInk} style={styles.flex}>
              En pause — exclu du total jusqu’à sa reprise.
            </AppText>
          </View>
        ) : null}

        {trial ? (
          <View role="alert" style={[styles.trial, { backgroundColor: colors.trialBg }]}>
            <View style={[styles.trialIcon, { backgroundColor: colors.surfaceRaised }]}>
              <SymbolView name={{ ios: 'gift', android: 'redeem', web: 'redeem' }} tintColor={colors.trialInk} size={22} />
            </View>
            <View style={styles.trialText}>
              <AppText variant="bodyLg" color={colors.trialInk}>
                {`Essai gratuit · ${plural(days, 'jour restant', 'jours restants')}`}
              </AppText>
              <AppText variant="label" color={colors.trialInk}>
                {`Devient payant le ${format(dues[0], 'd MMMM', { locale: fr })} · ${formatEuro(sub.price)} ${unit}`}
              </AppText>
              <View style={[styles.track, styles.trialTrack, { backgroundColor: colors.surfaceRaised }]}>
                <View style={[styles.fill, { width: `${trialProgress(days)}%`, backgroundColor: colors.trialInk }]} />
              </View>
            </View>
          </View>
        ) : null}

        {/* Texte très agrandi : les deux cartes passent l'une sous l'autre. */}
        <View style={[styles.cards, large && styles.stacked]}>
          <View
            accessible
            aria-label={`Coût annuel : ${formatEuro(annualCost(sub))}`}
            style={[styles.card, styles.statCard, large && styles.cardStacked, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.surfaceSunken }]}>
              <SymbolView name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }} tintColor={colors.ink} size={14} />
            </View>
            <AppText variant="caption" color={colors.inkMuted}>
              Coût annuel
            </AppText>
            <AppText style={styles.statValue}>{formatEuro(annualCost(sub))}</AppText>
          </View>
          {/* Toujours affichée : sans budget, elle le dit, et la toucher mène au champ budget du profil.
              Avec un budget, elle ne se touche pas : sans onPress plutôt que disabled, que le lecteur d'écran annonçait « estompé ». */}
          <Pressable
            role={share === null ? 'link' : undefined}
            aria-label={share === null ? 'Part du budget : aucun budget défini' : `Part du budget : ${share} %`}
            onPress={share === null ? () => router.navigate('/profile') : undefined}
            style={({ pressed }) => [
              styles.card,
              styles.statCard,
              large && styles.cardStacked,
              { backgroundColor: pressed && share === null ? colors.surfaceSunken : colors.surfaceRaised, borderColor: colors.cardBorder },
            ]}>
            <View style={[styles.statIcon, { backgroundColor: colors.surfaceSunken }]}>
              <SymbolView name={{ ios: 'chart.pie', android: 'pie_chart', web: 'pie_chart' }} tintColor={colors.ink} size={14} />
            </View>
            <AppText variant="caption" color={colors.inkMuted}>
              Part du budget
            </AppText>
            {share !== null ? (
              <>
                <AppText style={styles.statValue}>{`${share} %`}</AppText>
                <View style={[styles.track, { backgroundColor: colors.surfaceSunken }]}>
                  <View style={[styles.fill, { width: `${Math.min(100, Math.max(2, share))}%`, backgroundColor: colors.ink }]} />
                </View>
              </>
            ) : (
              <AppText variant="bodyLg">Aucun budget défini</AppText>
            )}
          </Pressable>
        </View>

        <View style={[styles.card, styles.listCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
          <View style={styles.listTitle}>
            <AppText variant="overline" color={colors.inkMuted}>
              Prochaines échéances
            </AppText>
          </View>
          {dues.map((date, index) => {
            const first = index === 0;
            return (
              <View
                key={date.toISOString()}
                accessible
                aria-label={`${dueLabel(date)}, ${formatEuro(sub.price)}`}
                style={styles.dueRow}>
                {/* Frise : un trait relie les 3 dates ; la prochaine porte la couleur du tag. */}
                <View style={styles.timeline}>
                  <View style={[styles.timelineLine, { backgroundColor: first ? 'transparent' : colors.line }]} />
                  <View style={[styles.timelineRing, first && { backgroundColor: colors.surfaceSunken }]}>
                    <View style={[styles.timelineDot, { backgroundColor: first ? tagColor(tagColorId) : colors.lineStrong }]} />
                  </View>
                  <View style={[styles.timelineLine, { backgroundColor: index === dues.length - 1 ? 'transparent' : colors.line }]} />
                </View>
                <AppText color={first ? colors.ink : colors.inkMuted} style={[styles.flex, first && styles.bold]}>
                  {dueLabel(date)}
                </AppText>
                <AppText style={styles.dueAmount}>{formatEuro(sub.price)}</AppText>
              </View>
            );
          })}
          <View
            accessible
            aria-label={`Rappels : ${remindersLabel(reminders.settings, reminders.active, sub.is_paused)}`}
            style={[styles.reminders, { borderTopColor: colors.line }]}>
            <View style={styles.remindersLabel}>
              <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} tintColor={colors.inkMuted} size={14} />
              <AppText color={colors.inkMuted}>Rappels</AppText>
            </View>
            {/* Les moments réglés dans le profil. */}
            <AppText style={[styles.bold, styles.remindersValue]}>
              {remindersLabel(reminders.settings, reminders.active, sub.is_paused)}
            </AppText>
          </View>
        </View>

        {canManage && !trial ? (
          <Button
            label="Gérer ou résilier"
            variant="secondary"
            icon={{ ios: 'arrow.up.right.square', android: 'open_in_new', web: 'open_in_new' }}
            onPress={openManage}
          />
        ) : null}
      </ScrollView>

      <View
        onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
        style={[
          styles.footer,
          large && styles.stacked,
          { paddingBottom: insets.bottom + space[2], backgroundColor: colors.surface, borderTopColor: colors.line },
        ]}>
        {actions.map((action) => (
          <Button
            key={action.key}
            label={action.label}
            variant={action.variant}
            icon={action.icon}
            onPress={action.onPress}
            disabled={busy}
            inRow={!large}
          />
        ))}
      </View>

      {/* Au-dessus des boutons du bas, 12 points plus haut. */}
      <ToastHost bottom={footerHeight + space[3]} />

      {/* Dans une Modal, comme sur l'accueil : fondu du fond, et le lecteur d'écran ne lit que la fenêtre. */}
      <Modal visible={confirmingDelete} transparent animationType="fade" onRequestClose={() => setConfirmingDelete(false)}>
        <ConfirmDialog
          title={confirmation.title}
          message={confirmation.message}
          confirmLabel="Supprimer"
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={deleteAndLeave}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: space[5],
  },
  content: {
    gap: space[3],
    paddingHorizontal: space[5],
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontFamily: fonts.sansBold,
  },
  muted: {
    opacity: 0.7,
  },
  topBar: {
    minHeight: 60,
    gap: space[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  round: {
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edit: {
    minHeight: size.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  // Le bandeau lime passe sous la carte sombre, qui le chevauche de 60 points.
  heroLime: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingTop: space[4],
    paddingHorizontal: space[5],
    paddingBottom: 74,
    borderRadius: radius.xl,
  },
  heroText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 160,
    gap: 2,
  },
  heroDate: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
  },
  countdown: {
    paddingVertical: space[2],
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  countdownText: {
    fontFamily: fonts.displayBold,
    fontSize: 15,
    lineHeight: 20,
  },
  heroNight: {
    marginTop: -72,
    marginHorizontal: space[2],
    padding: space[5],
    borderRadius: 28,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  identityText: {
    flex: 1,
    gap: space[1],
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.48,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  amountRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 18,
  },
  amount: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 50,
    letterSpacing: -1.38,
    fontVariant: ['tabular-nums'],
  },
  // 20 points au-dessus des bandeaux pause et essai, pour les détacher de la carte sombre.
  banner: {
    marginTop: space[2],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: 18,
  },
  trial: {
    marginTop: space[2],
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: space[4],
    borderRadius: radius.lg,
  },
  trialIcon: {
    width: size.tile,
    height: size.tile,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trialText: {
    flex: 1,
    gap: space[1],
  },
  track: {
    height: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  trialTrack: {
    marginTop: 6,
  },
  fill: {
    height: 6,
    borderRadius: radius.pill,
  },
  // Même respiration au-dessus des cartes chiffrées qu'en dessous (20 points).
  cards: {
    marginTop: space[2],
    flexDirection: 'row',
    gap: space[3],
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  statCard: {
    flex: 1,
    gap: 6,
    padding: space[4],
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
  },
  // 12 + 8 = 20 points entre les cartes chiffrées et la frise, pour aérer (demandé au test).
  listCard: {
    marginTop: space[2],
    paddingVertical: space[1],
    paddingHorizontal: space[4],
  },
  listTitle: {
    minHeight: 40,
    justifyContent: 'center',
  },
  dueRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  timeline: {
    width: 18,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  timelineLine: {
    flex: 1,
    width: 2,
  },
  // Anneau de 4 points autour du point de la prochaine échéance (transparent pour les suivantes).
  timelineRing: {
    padding: space[1],
    borderRadius: radius.pill,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  dueAmount: {
    fontFamily: fonts.display,
    fontSize: 15,
  },
  // « 3 jours avant, la veille, le jour même » passe à la ligne au lieu de sortir de la carte.
  reminders: {
    minHeight: 52,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingVertical: space[3],
    borderTopWidth: 1,
  },
  remindersLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  remindersValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  // Texte très agrandi : cartes chiffrées et boutons du pied l'un sous l'autre.
  stacked: {
    flexDirection: 'column',
  },
  // flex: 1 partage une rangée ; dans une colonne, la carte prend la hauteur de son contenu.
  cardStacked: {
    flex: 0,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: space[3],
    paddingTop: space[3],
    paddingHorizontal: space[5],
    borderTopWidth: 1,
  },
});
