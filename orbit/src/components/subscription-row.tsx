import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SubscriptionIcon } from '@/components/subscription-icon';
import { Colors, Fonts, Radius, Shadows, Spacing } from '@/constants/theme';
import { formatEuro, formatShortDate, nextBillingDate, reminderLabel } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

type SubscriptionRowProps = {
  subscription: SubscriptionWithTag;
};

export function SubscriptionRow({ subscription }: SubscriptionRowProps) {
  const paused = subscription.is_paused;
  const billingDate = nextBillingDate(subscription);
  const reminder = reminderLabel(billingDate);
  const date = formatShortDate(billingDate);
  // Comme la maquette : « Aujourd'hui » et « Demain » passent dans un badge rouge, les autres rappels restent en texte.
  const urgent = !paused && (reminder === 'Aujourd’hui' || reminder === 'Demain');
  const caption = paused ? 'exclu du total' : urgent || !reminder ? date : `${reminder} · ${date}`;

  return (
    <View style={[styles.row, paused && styles.pausedRow]}>
      <View style={paused && styles.pausedIcon}>
        <SubscriptionIcon
          name={subscription.name}
          website={subscription.website}
          tagColor={subscription.tag?.color ?? null}
        />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyLg" numberOfLines={1} color={paused ? Colors.inkMuted : Colors.ink}>
          {subscription.name}
        </AppText>
        <View style={styles.captionRow}>
          {urgent ? (
            <AppText variant="caption" color={Colors.danger} style={[styles.badge, styles.urgentBadge]}>
              {reminder}
            </AppText>
          ) : null}
          {paused ? (
            <AppText variant="caption" color={Colors.limeInk} style={[styles.badge, styles.pausedBadge]}>
              En pause
            </AppText>
          ) : null}
          <AppText variant="caption" color={Colors.inkMuted}>
            {caption}
          </AppText>
        </View>
      </View>
      <View style={styles.amount}>
        <AppText variant="amount" color={paused ? Colors.inkMuted : Colors.ink}>
          {formatEuro(subscription.price)}
        </AppText>
        <AppText variant="caption" color={Colors.inkMuted}>
          {subscription.billing_cycle === 'monthly' ? '/ mois' : '/ an'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: Spacing[4],
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceRaised,
    boxShadow: Shadows.card,
  },
  // Ligne « enfoncée » : fond plus foncé que les lignes actives, sans ombre.
  pausedRow: {
    backgroundColor: Colors.surfaceSunken,
    boxShadow: 'none',
  },
  pausedIcon: {
    opacity: 0.45,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    fontFamily: Fonts.sansSemiBold,
    borderRadius: Radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 1,
    overflow: 'hidden',
  },
  urgentBadge: {
    backgroundColor: Colors.dangerSoft,
  },
  pausedBadge: {
    backgroundColor: Colors.limeSoft,
  },
  amount: {
    alignItems: 'flex-end',
  },
});
