import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { fonts, radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export const LOCK_TEXT =
  Platform.OS === 'ios' ? 'Utilise Face ID pour voir tes abonnements.' : 'Utilise ton empreinte pour voir tes abonnements.';

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.surface, paddingTop: insets.top + space[4], paddingBottom: insets.bottom + space[3] },
      ]}>
      <View style={styles.brand} aria-hidden>
        <Svg viewBox="0 0 100 100" width={30} height={30}>
          <Circle cx={50} cy={50} r={34} fill="none" strokeWidth={6} stroke={colors.ink} />
          <Circle cx={50} cy={50} r={9} fill={colors.ink} />
          <Circle cx={74} cy={26} r={10} strokeWidth={5} fill={colors.lime} stroke={colors.surface} />
        </Svg>
        <AppText style={styles.brandName}>Orbit</AppText>
      </View>

      <View style={styles.flex} />

      <View style={[styles.badge, { backgroundColor: colors.lime }]} aria-hidden>
        <Svg viewBox="0 0 24 24" width={54} height={54} fill="none" stroke={colors.onLime} strokeWidth={1.6}>
          <Rect x={4} y={11} width={16} height={10} rx={2.5} />
          <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </Svg>
      </View>
      <AppText variant="titleLg" role="heading" style={styles.title}>
        Orbit est verrouillé
      </AppText>
      <AppText color={colors.inkMuted} style={styles.centered}>
        {LOCK_TEXT}
      </AppText>

      <View style={styles.flex} />

      <View style={styles.action}>
        <Button
          label="Déverrouiller"
          icon={{ ios: 'faceid', android: 'fingerprint', web: 'fingerprint' }}
          onPress={onUnlock}
        />
      </View>
      <AppText variant="caption" color={colors.inkMuted} style={styles.fallback}>
        Le code du téléphone fonctionne aussi.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: space[8],
  },
  flex: {
    flex: 1,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  brandName: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 22,
  },
  badge: {
    width: 132,
    height: 132,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 28,
    marginBottom: space[2],
    textAlign: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
  },
  fallback: {
    marginTop: 14,
    textAlign: 'center',
  },
});
