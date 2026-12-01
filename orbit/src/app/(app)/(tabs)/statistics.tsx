import { format, getDate, getDaysInMonth, getISODay, startOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadFailure, OfflineBanner } from '@/components/load-failure';
import { SegmentedControl } from '@/components/segmented-control';
import { TagRing } from '@/components/tag-ring';
import { fonts, motion, radius, space, tagColor, textScale } from '@/constants/theme';
import { useCountUp } from '@/hooks/use-count-up';
import { useLargeText } from '@/hooks/use-large-text';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { useTheme } from '@/hooks/use-theme';
import { formatEuro, monthlySavings, monthlyTotal } from '@/lib/billing';
import { monthBillings, mostExpensive, savingsSinceStart, tagBreakdown } from '@/lib/statistics';

type Period = 'month' | 'year';

const PERIODS: { value: Period; label: string }[] = [
  { value: 'month', label: 'Mois' },
  { value: 'year', label: 'Année' },
];

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
// « 45,2 % » : une décimale, virgule française.
const percentLabel = (value: number) => `${value.toFixed(1).replace('.', ',')} %`;
const plural = (count: number, one: string, many: string) => `${count} ${count > 1 ? many : one}`;

export default function StatisticsScreen() {
  const { colors } = useTheme();
  const large = useLargeText();
  const { subscriptions, view, offlineBanner, refresh } = useSubscriptions();
  const [period, setPeriod] = useState<Period>('month');
  // Mois ou Année : tous les montants sont multipliés par 12 en Année, les pourcentages ne changent pas.
  const factor = period === 'year' ? 12 : 1;
  const unit = period === 'year' ? 'par an' : 'par mois';

  const today = new Date();
  const breakdown = tagBreakdown(subscriptions, today);
  const total = monthlyTotal(subscriptions, today);
  const top = mostExpensive(subscriptions, today);
  const billings = monthBillings(subscriptions, today);
  const monthItems = [...billings.values()].flat();
  const hasPauses = subscriptions.some((sub) => sub.is_paused);
  const savings = monthlySavings(subscriptions);
  const savedSoFar = savingsSinceStart(subscriptions, today);
  // Passer de Mois à Année fait défiler les montants vers leur nouvelle valeur (400 ms).
  const shownTotal = useCountUp(total * factor, motion.periodSwitch);
  const shownTop = useCountUp((top?.cost ?? 0) * factor, motion.periodSwitch);
  const shownSavings = useCountUp(savings * factor, motion.periodSwitch);

  // Grille du calendrier : des cases vides jusqu'au jour de la semaine du 1er (lundi = 1), puis les jours.
  const firstDay = startOfMonth(today);
  const leadingBlanks = getISODay(firstDay) - 1;
  const cells: (number | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: getDaysInMonth(today) }, (_, index) => index + 1),
  ];
  const monthName = format(today, 'MMMM', { locale: fr });

  const header = (
    // Texte très agrandi : le choix Mois / Année passe sous le titre (« Statistiques » était coupé en deux).
    <View style={[styles.header, large && styles.headerStacked]}>
      <AppText variant="titleLg" role="heading">
        Statistiques
      </AppText>
      <View style={large ? styles.periodStacked : styles.period}>
        <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} label="Période" />
      </View>
    </View>
  );

  let body;
  if (view === 'loading') {
    body = (
      <View aria-busy style={styles.content}>
        {[160, 300, 64].map((height) => (
          <View key={height} style={[styles.skeleton, { height, backgroundColor: colors.skeleton }]} />
        ))}
      </View>
    );
  } else if (view === 'offline' || view === 'error') {
    body = <LoadFailure offline={view === 'offline'} onRetry={refresh} />;
  } else if (breakdown.length === 0) {
    // Aucun abonnement qui coûte quelque chose ce mois-ci (aucun, ou tous en pause ou en essai).
    body = (
      <View style={styles.centered}>
        <SymbolView name={{ ios: 'chart.pie', android: 'pie_chart', web: 'pie_chart' }} tintColor={colors.inkMuted} size={56} />
        <AppText variant="titleMd" role="heading" style={styles.emptyTitle}>
          Pas encore de statistiques
        </AppText>
        <AppText color={colors.inkMuted} style={[styles.centeredText, styles.emptyText]}>
          Ajoute un abonnement pour voir où part ton argent, catégorie par catégorie.
        </AppText>
        <Button label="Ajouter un abonnement" onPress={() => router.push('/subscription-form')} />
      </View>
    );
  } else {
    body = (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          accessible
          aria-label={`Répartition : ${breakdown.map((group) => `${group.label} ${Math.round(group.percent)} %`).join(', ')}`}
          style={[
            styles.card,
            styles.donutCard,
            large && styles.donutStacked,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder },
          ]}>
          <TagRing size={128} radius={38} strokeWidth={12} groups={breakdown}>
            <AppText style={styles.donutTotal} numberOfLines={1} adjustsFontSizeToFit>
              {formatEuro(shownTotal)}
            </AppText>
            <AppText color={colors.inkMuted} style={styles.donutUnit}>
              {unit}
            </AppText>
          </TagRing>
          <View style={[styles.legend, large && styles.legendStacked]}>
            {breakdown.map((group) => (
              <View key={group.tagId ?? 'none'} style={styles.legendRow}>
                <View style={[styles.dot, { backgroundColor: tagColor(group.colorId) }]} />
                <AppText variant="label" style={styles.flex}>
                  {group.label}
                </AppText>
                <AppText variant="label" style={styles.legendPercent}>
                  {percentLabel(group.percent)}
                </AppText>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.card, styles.calendarCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
          <View style={styles.calendarHeader}>
            <AppText style={styles.monthName}>{monthName.charAt(0).toUpperCase() + monthName.slice(1)}</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              {`${plural(monthItems.length, 'prélèvement', 'prélèvements')} · ${formatEuro(monthItems.reduce((sum, sub) => sum + sub.price, 0))}`}
            </AppText>
          </View>
          {/* Les initiales des jours ne disent rien à VoiceOver : chaque case annonce sa date complète. */}
          <View aria-hidden style={styles.grid}>
            {WEEKDAYS.map((weekday, index) => (
              <AppText
                key={index}
                variant="caption"
                color={colors.inkMuted}
                maxFontSizeMultiplier={textScale.standardMax}
                style={[styles.cell, styles.weekday]}>
                {weekday}
              </AppText>
            ))}
          </View>
          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (day === null) return <View key={`blank-${index}`} style={styles.cell} />;
              const items = billings.get(day) ?? [];
              const isToday = day === getDate(today);
              const isPast = day < getDate(today);
              return (
                <View
                  key={day}
                  accessible
                  aria-label={`${day} ${monthName}${items.length ? ` : ${items.map((sub) => sub.name).join(', ')}` : ''}`}
                  style={[styles.cell, styles.day]}>
                  <View style={[styles.dayNumber, isToday && { borderWidth: 1.5, borderColor: colors.ink }]}>
                    {/* Chiffre plafonné : il tient dans son rond de 28 points. VoiceOver lit la date complète. */}
                    <AppText
                      maxFontSizeMultiplier={textScale.standardMax}
                      color={isPast && items.length === 0 ? colors.inkMuted : colors.ink}
                      style={[styles.dayText, items.length > 0 && styles.dayBilled]}>
                      {day}
                    </AppText>
                  </View>
                  <View style={styles.dots}>
                    {items.slice(0, 3).map((sub) => (
                      <View key={sub.id} style={[styles.smallDot, { backgroundColor: tagColor(sub.tag?.color) }]} />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {top ? (
          <View
            accessible
            aria-label={`Le plus cher : ${top.sub.name}, ${formatEuro(top.cost * factor)} ${unit}`}
            style={[styles.top, large && styles.topStacked, { backgroundColor: colors.limeSoft }]}>
            <View style={large ? null : styles.flex}>
              <AppText variant="overline" color={colors.limeInk}>
                Le plus cher
              </AppText>
              <AppText variant="bodyLg" color={colors.limeInk} style={styles.bold}>
                {top.sub.name}
              </AppText>
            </View>
            <AppText color={colors.limeInk} style={styles.topAmount}>
              {`${formatEuro(shownTop)} ${period === 'year' ? '/ an' : '/ mois'}`}
            </AppText>
          </View>
        ) : null}

        {/* Masquée tant qu'aucun abonnement n'est en pause. */}
        {hasPauses ? (
          <View
            accessible
            aria-label={`Tes économies : ${formatEuro(savings * factor)} ${unit} grâce à tes pauses, ${formatEuro(savedSoFar)} économisés depuis le début`}
            style={[styles.savings, { backgroundColor: colors.night }]}>
            <AppText variant="overline" color={colors.onNightMuted}>
              Tes économies
            </AppText>
            <View style={styles.savingsRow}>
              <AppText color={colors.lime} style={styles.savingsAmount} maxFontSizeMultiplier={textScale.standardMax}>
                {formatEuro(shownSavings)}
              </AppText>
              <AppText variant="label" color={colors.onNightMuted}>
                {`${unit} grâce à tes pauses`}
              </AppText>
            </View>
            <AppText variant="label" color={colors.onNightMuted}>
              <AppText variant="label" color={colors.onNight} style={styles.savedSoFar}>
                {formatEuro(savedSoFar)}
              </AppText>
              {' économisés depuis le début'}
            </AppText>
          </View>
        ) : null}
      </ScrollView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.surface }]}>
      {header}
      {offlineBanner ? (
        <View style={styles.banner}>
          <OfflineBanner />
        </View>
      ) : null}
      {body}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontFamily: fonts.sansBold,
  },
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingHorizontal: space[5],
  },
  headerStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    paddingVertical: space[2],
  },
  period: {
    width: 168,
  },
  periodStacked: {
    alignSelf: 'stretch',
  },
  banner: {
    paddingHorizontal: space[5],
  },
  content: {
    gap: space[3],
    paddingTop: space[3],
    paddingHorizontal: space[5],
    paddingBottom: space[8],
  },
  skeleton: {
    borderRadius: radius.lg,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[8],
    paddingBottom: space[8],
  },
  centeredText: {
    textAlign: 'center',
  },
  emptyTitle: {
    marginTop: space[4],
  },
  emptyText: {
    maxWidth: 290,
    marginBottom: space[3],
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  donutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    padding: space[4],
  },
  donutTotal: {
    fontFamily: fonts.display,
    fontSize: 15,
    lineHeight: 20,
  },
  donutUnit: {
    fontFamily: fonts.sansSemi,
    fontSize: 10,
    lineHeight: 12,
  },
  donutStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  legend: {
    flex: 1,
    gap: 9,
  },
  legendStacked: {
    flex: 0,
    alignSelf: 'stretch',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  legendPercent: {
    fontFamily: fonts.display,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  calendarCard: {
    padding: space[4],
  },
  calendarHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: space[3],
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: space[2],
  },
  monthName: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  // Sept colonnes égales : 100 % ÷ 7.
  cell: {
    width: `${100 / 7}%`,
  },
  weekday: {
    lineHeight: 28,
    textAlign: 'center',
    fontFamily: fonts.sansSemi,
  },
  day: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayNumber: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontFamily: fonts.display,
    fontSize: 14,
    lineHeight: 18,
  },
  dayBilled: {
    fontFamily: fonts.displayBold,
  },
  dots: {
    height: 5,
    flexDirection: 'row',
    gap: 2,
  },
  smallDot: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingVertical: 14,
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
  },
  topStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  topAmount: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
  },
  savings: {
    gap: space[1],
    paddingVertical: 18,
    paddingHorizontal: space[5],
    borderRadius: radius.lg,
  },
  savingsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: space[2],
  },
  savingsAmount: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
  },
  savedSoFar: {
    fontFamily: fonts.display,
  },
});
