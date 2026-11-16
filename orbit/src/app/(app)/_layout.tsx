import { Stack } from 'expo-router';

import { ToastProvider } from '@/components/toast';
import { useTheme } from '@/hooks/use-theme';

export default function AppLayout() {
  const { colors } = useTheme();

  return (
    // Le toast vit au-dessus de tous les écrans : il reste visible après un retour (suppression depuis la fiche).
    <ToastProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="subscription-form" options={{ presentation: 'modal' }} />
        <Stack.Screen name="subscription/[id]" />
      </Stack>
    </ToastProvider>
  );
}
