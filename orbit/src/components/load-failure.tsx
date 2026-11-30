import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { fonts, radius, size, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const WIFI_OFF = { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' } as const;

const TEXTS = {
  offline: {
    title: 'Pas de connexion',
    message: 'Vérifie ton Wi-Fi ou tes données mobiles. Orbit se met à jour dès que le réseau revient.',
  },
  error: {
    title: 'Impossible de charger tes abonnements.',
    message: 'Le serveur ne répond pas. Réessaie dans un instant.',
  },
};

const BANNER = { title: 'Pas de connexion', message: 'Tu vois tes dernières données chargées.' };

// role="alert" dit aux lecteurs d'écran que le message est important, mais ne le fait pas lire
// à son apparition (aria-live n'existe que sur Android) : on l'annonce, comme les toasts.
function useAnnounce(text: string) {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}

// À la place des données : « Pas de connexion » sans réseau, l'erreur serveur sinon.
export function LoadFailure({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  const { colors } = useTheme();
  const { title, message } = TEXTS[offline ? 'offline' : 'error'];
  useAnnounce(`${title} ${message}`);

  return (
    <View role="alert" style={styles.centered}>
      {offline ? <SymbolView name={WIFI_OFF} tintColor={colors.inkMuted} size={size.stateIcon} /> : null}
      <AppText variant="titleMd" style={styles.centeredText}>
        {title}
      </AppText>
      <AppText color={colors.inkMuted} style={styles.centeredText}>
        {message}
      </AppText>
      <Button label="Réessayer" onPress={onRetry} />
    </View>
  );
}

// Au-dessus des données déjà affichées, quand le réseau coupe.
export function OfflineBanner() {
  const { colors } = useTheme();
  useAnnounce(`${BANNER.title}. ${BANNER.message}`);

  return (
    <View role="alert" style={[styles.banner, { backgroundColor: colors.warningSoft }]}>
      <SymbolView name={WIFI_OFF} tintColor={colors.warning} size={size.bannerIcon} />
      <View style={styles.bannerTexts}>
        <AppText variant="label" color={colors.warning} style={styles.bold}>
          {BANNER.title}
        </AppText>
        <AppText variant="caption" color={colors.warning}>
          {BANNER.message}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
    paddingHorizontal: space[6],
    paddingBottom: space[8],
  },
  centeredText: {
    textAlign: 'center',
  },
  banner: {
    minHeight: size.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
  },
  bannerTexts: {
    flex: 1,
  },
  bold: {
    fontFamily: fonts.sansBold,
  },
});
