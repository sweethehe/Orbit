import { Stack } from 'expo-router';

import { Colors, Fonts } from '@/constants/theme';

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.surface },
        headerStyle: { backgroundColor: Colors.surface },
        headerShadowVisible: false,
        headerTintColor: Colors.ink,
        headerTitleStyle: { fontFamily: Fonts.displaySemiBold },
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Screen name="profile" options={{ headerShown: true, title: 'Profil' }} />
      <Stack.Screen name="subscription-form" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
