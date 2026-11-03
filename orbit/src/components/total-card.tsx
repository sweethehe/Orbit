import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { formatAmount, formatEuro, monthlyTotal, upcomingWeek } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

type TotalCardProps = {
  subscriptions: SubscriptionWithTag[];
};

export function TotalCard({ subscriptions }: TotalCardProps) {
  const count = subscriptions.length;
  const total = monthlyTotal(subscriptions);
  const week = upcomingWeek(subscriptions);
  const weekLabel =
    week.count === 0
      ? 'Rien de prélevé cette semaine'
      : `${week.count} ${week.count > 1 ? 'prélèvements' : 'prélèvement'} cette semaine`;

  return (
    <View style={styles.card} aria-label="Total mensuel">
      <View style={styles.top}>
        <View style={styles.totalColumn}>
          <AppText variant="overline" color={Colors.onNightMuted}>
            Total mensuel
          </AppText>
          <AppText variant="amountHero" color={Colors.onNight} numberOfLines={1}>
            {formatAmount(total)}
            <AppText color={Colors.onNight} style={styles.currency}>
              {' €'}
            </AppText>
          </AppText>
          {count === 0 ? (
            <AppText variant="caption" color={Colors.onNightMuted}>
              Aucun abonnement suivi
            </AppText>
          ) : (
            <AppText variant="caption" color={Colors.onNightMuted}>
              {'soit '}
              <AppText variant="caption" color={Colors.lime} style={styles.bold}>
                {formatEuro(total * 12)}
              </AppText>
              {' par an'}
            </AppText>
          )}
        </View>

        <View style={styles.ring} aria-label={`${count} abonnements`}>
          <AppText color={Colors.onNight} style={styles.ringCount}>
            {count}
          </AppText>
          <AppText color={Colors.onNightMuted} style={styles.ringLabel}>
            abos
          </AppText>
        </View>
      </View>

      <View style={styles.week}>
        <AppText variant="label" color={Colors.onNightMuted} style={styles.weekLabel}>
          {weekLabel}
        </AppText>
        <AppText variant="amount" color={Colors.lime}>
          {formatEuro(week.total)}
        </AppText>
      </View>
    </View>
  );
}

const RING = 96;

const styles = StyleSheet.create({
  card: {
    padding: Spacing[5],
    borderRadius: Radius.xl,
    backgroundColor: Colors.night,
  },
  top: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing[3],
  },
  totalColumn: {
    flex: 1,
    gap: Spacing[1],
  },
  currency: {
    fontFamily: Fonts.displaySemiBold,
    fontSize: 24,
  },
  bold: {
    fontFamily: Fonts.sansBold,
  },
  ring: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 10,
    borderColor: Colors.nightLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCount: {
    fontFamily: Fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 26,
  },
  ringLabel: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 10,
    lineHeight: 12,
  },
  week: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing[4],
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.nightLine,
  },
  weekLabel: {
    fontFamily: Fonts.sansMedium,
  },
});
