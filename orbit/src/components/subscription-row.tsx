import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SubscriptionIcon } from '@/components/subscription-icon';
import { fonts, motion, radius, reminderColor, reminderTone, size, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatEuro, isInTrial, reminder, spokenLabel } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

type SubscriptionRowProps = {
  subscription: SubscriptionWithTag;
  onPress: () => void;
  // Équivalents sans geste du glissement, proposés par VoiceOver et TalkBack.
  accessibilityActions?: { name: string; label: string }[];
  onAccessibilityAction?: (name: string) => void;
};

export function SubscriptionRow({ subscription, onPress, accessibilityActions, onAccessibilityAction }: SubscriptionRowProps) {
  const { colors } = useTheme();
  const paused = subscription.is_paused;
  const trial = isInTrial(subscription);
  const r = reminder(subscription);
  const tone = reminderTone(r.days, r.trial);
  // La couleur renforce le texte (gris, normal, orange) ; elle ne porte jamais seule l'information.
  const textColor = paused || r.badge ? colors.inkMuted : reminderColor(tone, colors);
  const strong = !paused && !r.badge && tone === 'warning';

  return (
    <Pressable
      role="button"
      aria-label={spokenLabel(subscription)}
      onPress={onPress}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={(event) => onAccessibilityAction?.(event.nativeEvent.actionName)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: paused ? colors.surfaceSunken : colors.surfaceRaised, borderColor: colors.cardBorder },
        pressed && styles.pressed,
      ]}>
      <View style={paused && styles.pausedIcon}>
        <SubscriptionIcon
          name={subscription.name}
          website={subscription.website}
          tagColorId={subscription.tag?.color ?? null}
        />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyLg" numberOfLines={1} color={paused ? colors.inkMuted : colors.ink}>
          {subscription.name}
        </AppText>
        <View style={styles.captionRow}>
          {trial ? (
            <View style={[styles.badge, styles.trialBadge, { backgroundColor: colors.trialBg }]}>
              <SymbolView name={{ ios: 'gift', android: 'redeem', web: 'redeem' }} tintColor={colors.trialInk} size={12} />
              <AppText variant="caption" color={colors.trialInk} style={styles.badgeText}>
                Essai
              </AppText>
            </View>
          ) : null}
          {paused ? (
            <View style={[styles.badge, { backgroundColor: colors.limeSoft }]}>
              <AppText variant="caption" color={colors.limeInk} style={styles.badgeText}>
                En pause
              </AppText>
            </View>
          ) : r.badge ? (
            <View style={[styles.badge, { backgroundColor: colors.dangerSoft }]}>
              <AppText variant="caption" color={colors.danger} style={styles.badgeText}>
                {r.badge}
              </AppText>
            </View>
          ) : null}
          <AppText variant="caption" color={textColor} style={strong && styles.strong} numberOfLines={1}>
            {paused ? 'exclu du total' : r.text}
          </AppText>
        </View>
      </View>
      <View style={styles.amount}>
        <AppText variant="amount" color={paused ? colors.inkMuted : colors.ink}>
          {formatEuro(subscription.price)}
        </AppText>
        <AppText variant="caption" color={colors.inkMuted}>
          {subscription.billing_cycle === 'monthly' ? '/ mois' : '/ an'}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  pressed: {
    transform: [{ scale: motion.pressScale }],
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  trialBadge: {
    paddingLeft: 6,
  },
  badgeText: {
    fontFamily: fonts.sansSemi,
  },
  strong: {
    fontFamily: fonts.sansBold,
  },
  amount: {
    alignItems: 'flex-end',
    minWidth: size.touchMin,
  },
});
