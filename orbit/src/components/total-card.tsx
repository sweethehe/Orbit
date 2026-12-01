import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolateColor, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { TagRing } from '@/components/tag-ring';
import { fonts, motion, radius, size, space, textScale } from '@/constants/theme';
import { useCountUp } from '@/hooks/use-count-up';
import { useLargeText } from '@/hooks/use-large-text';
import { useTheme } from '@/hooks/use-theme';
import { budgetStatus, costByTag, formatAmount, formatBudget, formatEuro, monthlyTotal, upcomingWeek } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

type TotalCardProps = {
  subscriptions: SubscriptionWithTag[];
  budget: number | null;
  // Lien « Définir un budget », affiché sans budget : il mène au profil.
  onSetBudget: () => void;
};

const RING = 96;

export function TotalCard({ subscriptions, budget, onSetBudget }: TotalCardProps) {
  const { colors } = useTheme();
  const large = useLargeText();
  const count = subscriptions.length;
  const total = monthlyTotal(subscriptions);
  // Le montant défile jusqu'à sa valeur au premier affichage et à chaque changement (600 ms).
  const shownTotal = useCountUp(total, motion.counter, true);
  const week = upcomingWeek(subscriptions);
  const groups = costByTag(subscriptions);
  const status = budgetStatus(total, budget);
  // Au-delà de 100 %, la barre reste pleine et passe en orange ; le texte dit de combien on dépasse.
  const over = status !== null && status.over > 0;
  const budgetColor = over ? colors.warningOnNight : colors.lime;
  const fillTarget = status?.fill ?? 0;

  // La barre se remplit jusqu'à sa valeur (600 ms) ; avec « Réduire les animations », Reanimated
  // l'affiche directement remplie. Le passage à l'orange, lui, reste un fondu.
  const fill = useSharedValue(0);
  const overProgress = useSharedValue(over ? 1 : 0);
  useEffect(() => {
    fill.value = withTiming(fillTarget, { duration: motion.budgetBar, easing: Easing.out(Easing.cubic) });
  }, [fill, fillTarget]);
  useEffect(() => {
    overProgress.value = withTiming(over ? 1 : 0, { duration: motion.budgetBar, reduceMotion: ReduceMotion.Never });
  }, [overProgress, over]);
  const fillStyle = useAnimatedStyle(() => ({
    width: `${fill.value}%`,
    backgroundColor: interpolateColor(overProgress.value, [0, 1], [colors.lime, colors.warningOnNight]),
  }));
  const weekLabel =
    week.count === 0
      ? 'Rien de prélevé dans les 7 jours'
      : `${week.count} ${week.count > 1 ? 'prélèvements' : 'prélèvement'} dans les 7 jours`;
  // Lu d'une traite par VoiceOver et TalkBack, avec le montant final (pas les valeurs de passage).
  const totalLabel = `Total mensuel : ${formatEuro(total)}, ${count === 0 ? 'aucun abonnement suivi' : `soit ${formatEuro(total * 12)} par an`}`;

  return (
    <View style={[styles.card, { backgroundColor: colors.night }]}>
      {/* Texte très agrandi : l'anneau passe sous le total au lieu de lui prendre la moitié de la largeur. */}
      <View style={[styles.top, large && styles.topStacked]}>
        <View accessible aria-label={totalLabel} style={[styles.totalColumn, large && styles.totalStacked]}>
          <AppText variant="overline" color={colors.onNightMuted}>
            Total mensuel
          </AppText>
          {/* Gros chiffre plafonné : il grandit jusqu'à la plus grande taille standard, puis se réduit
              pour tenir sur sa ligne au lieu d'être coupé (« 9.. »). */}
          <AppText
            variant="amountHero"
            color={colors.onNight}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={textScale.standardMax}>
            {formatAmount(shownTotal)}
            <AppText color={colors.onNight} style={styles.currency} maxFontSizeMultiplier={textScale.standardMax}>
              {' €'}
            </AppText>
          </AppText>
          {count === 0 ? (
            <AppText variant="caption" color={colors.onNightMuted}>
              Aucun abonnement suivi
            </AppText>
          ) : (
            <AppText variant="caption" color={colors.onNightMuted}>
              {'soit '}
              <AppText variant="caption" color={colors.lime} style={styles.bold}>
                {formatEuro(total * 12)}
              </AppText>
              {' par an'}
            </AppText>
          )}
        </View>

        <View accessible aria-label={`${count} ${count > 1 ? 'abonnements' : 'abonnement'}`}>
          <TagRing size={RING} radius={40} strokeWidth={10} groups={groups} trackColor={colors.nightLine}>
            <AppText color={colors.onNight} style={styles.ringCount}>
              {count}
            </AppText>
            <AppText color={colors.onNightMuted} style={styles.ringUnit}>
              abos
            </AppText>
          </TagRing>
        </View>
      </View>

      {status && budget ? (
        <View style={styles.budget}>
          <View style={[styles.track, { backgroundColor: colors.nightLine }]}>
            <Animated.View style={[styles.fill, fillStyle]} />
          </View>
          <View style={styles.budgetTextRow}>
            {over ? (
              <SymbolView name={{ ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' }} tintColor={budgetColor} size={14} />
            ) : null}
            <AppText variant="caption" color={over ? budgetColor : colors.onNightMuted} style={styles.budgetText}>
              {over
                ? `${formatEuro(status.over)} au-dessus de ton budget`
                : `${status.percent} % de ton budget de ${formatBudget(budget)}`}
            </AppText>
          </View>
        </View>
      ) : (
        <Pressable role="link" onPress={onSetBudget} style={styles.setBudget}>
          <AppText variant="label" color={colors.onNight} style={styles.setBudgetText}>
            Définir un budget
          </AppText>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={colors.onNight} size={12} />
        </Pressable>
      )}

      <View
        accessible
        aria-label={`${weekLabel} : ${formatEuro(week.total)}`}
        style={[styles.week, large && styles.weekStacked, { borderTopColor: colors.nightLine }]}>
        <AppText variant="label" color={colors.onNightMuted} style={styles.weekLabel}>
          {weekLabel}
        </AppText>
        <AppText variant="amount" color={colors.lime}>
          {formatEuro(week.total)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: space[5],
    borderRadius: radius.xl,
  },
  top: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  topStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  totalColumn: {
    flex: 1,
    gap: space[1],
  },
  totalStacked: {
    flex: 0,
    alignSelf: 'stretch',
  },
  currency: {
    fontFamily: fonts.display,
    fontSize: 24,
  },
  bold: {
    fontFamily: fonts.sansBold,
  },
  ringCount: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 26,
  },
  ringUnit: {
    fontFamily: fonts.sansSemi,
    fontSize: 10,
    lineHeight: 12,
  },
  budget: {
    marginTop: 14,
    gap: space[2],
  },
  track: {
    height: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: radius.pill,
  },
  budgetTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  budgetText: {
    fontFamily: fonts.sansSemi,
  },
  setBudget: {
    alignSelf: 'flex-start',
    minHeight: size.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: space[2],
  },
  setBudgetText: {
    fontFamily: fonts.sansBold,
    textDecorationLine: 'underline',
  },
  week: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space[4],
    paddingTop: 14,
    borderTopWidth: 1,
  },
  weekStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: space[1],
  },
  weekLabel: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
  },
});
