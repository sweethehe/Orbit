import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { fonts, radius, space, tagColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { costByTag, formatAmount, formatEuro, monthlyTotal, upcomingWeek } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

type TotalCardProps = {
  subscriptions: SubscriptionWithTag[];
};

const RING = 96;
// Cercle de rayon 40 dans un carré de 100 : sa circonférence est 2 × π × 40.
const CIRCUMFERENCE = 2 * Math.PI * 40;
// Petit espace entre deux segments, comme dans la maquette.
const GAP = 2.5;

// Chaque segment commence là où le précédent s'arrête : on cumule les fractions déjà dessinées.
function ringSegments(groups: { colorId: string | null; cost: number }[], total: number) {
  const segments: { color: string; length: number; offset: number }[] = [];
  let start = 0;
  for (const group of groups) {
    const fraction = total > 0 ? group.cost / total : 0;
    segments.push({
      color: tagColor(group.colorId),
      length: Math.max(0, fraction * CIRCUMFERENCE - (groups.length > 1 ? GAP : 0)),
      offset: -start * CIRCUMFERENCE,
    });
    start += fraction;
  }
  return segments;
}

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

  const segments = ringSegments(groups, total);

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

        <View style={styles.ring} aria-label={`${count} abonnements`}>
          <Svg width={RING} height={RING} viewBox="0 0 100 100">
            <Circle cx={50} cy={50} r={40} fill="none" stroke={colors.nightLine} strokeWidth={10} />
            <G transform="rotate(-90 50 50)">
              {segments.map((segment, index) => (
                <Circle
                  key={index}
                  cx={50}
                  cy={50}
                  r={40}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={10}
                  strokeDasharray={`${segment.length} ${CIRCUMFERENCE}`}
                  strokeDashoffset={segment.offset}
                />
              ))}
            </G>
          </Svg>
          <View style={styles.ringLabel}>
            <AppText color={colors.onNight} style={styles.ringCount}>
              {count}
            </AppText>
            <AppText color={colors.onNightMuted} style={styles.ringUnit}>
              abos
            </AppText>
          </View>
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
  ring: {
    width: RING,
    height: RING,
  },
  ringLabel: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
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
