import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LoadFailure } from '@/components/load-failure';
import { SessionProvider, useSession } from '@/hooks/use-session';
import { ThemeProvider, useTheme } from '@/hooks/use-theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    // Requis par react-native-gesture-handler pour les gestes de glissement des lignes.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <SessionProvider>
          <RootNavigator />
        </SessionProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { session, isLoading, waitingForNetwork, retrySession } = useSession();
  const { colors, scheme, isLoaded: themeLoaded } = useTheme();
  const [fontsLoaded, fontsError] = useFonts({
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const ready = (fontsLoaded || fontsError) && !isLoading && themeLoaded;

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  const statusBar = <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;

  // Ouverte sans réseau, la session ne peut pas être vérifiée : ni Connexion, ni l'app, jusqu'au retour du réseau.
  if (waitingForNetwork) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        {statusBar}
        <LoadFailure offline onRetry={retrySession} />
      </View>
    );
  }

  return (
    <>
      {statusBar}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
