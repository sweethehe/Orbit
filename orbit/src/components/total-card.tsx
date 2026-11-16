import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { TagRing } from '@/components/tag-ring';
import { fonts, radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { costByTag, formatAmount, formatEuro, monthlyTotal, upcomingWeek } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

type TotalCardProps = {
  subscriptions: SubscriptionWithTag[];
};

const RING = 96;

export function TotalCard({ subscriptions }: TotalCardProps) {
  const { colors } = useTheme();
  const count = subscriptions.length;
  const total = monthlyTotal(subscriptions);
  const week = upcomingWeek(subscriptions);
  const groups = costByTag(subscriptions);
  const weekLabel =
    week.count === 0
      ? 'Rien de prélevé dans les 7 jours'
      : `${week.count} ${week.count > 1 ? 'prélèvements' : 'prélèvement'} dans les 7 jours`;

  return (
    <View style={[styles.card, { backgroundColor: colors.night }]} aria-label="Total mensuel">
      <View style={styles.top}>
        <View style={styles.totalColumn}>
          <AppText variant="overline" color={colors.onNightMuted}>
            Total mensuel
          </AppText>
          <AppText variant="amountHero" color={colors.onNight} numberOfLines={1}>
            {formatAmount(total)}
            <AppText color={colors.onNight} style={styles.currency}>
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

        <View aria-label={`${count} abonnements`}>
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

      <View style={[styles.week, { borderTopColor: colors.nightLine }]}>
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
  totalColumn: {
    flex: 1,
    gap: space[1],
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
  week: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space[4],
    paddingTop: 14,
    borderTopWidth: 1,
  },
  weekLabel: {
    fontFamily: fonts.sansMedium,
  },
});
