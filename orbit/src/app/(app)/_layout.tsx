import { Stack } from 'expo-router';

import { ToastProvider } from '@/components/toast';
import { LockProvider } from '@/hooks/use-lock';
import { RemindersProvider } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';

export default function AppLayout() {
  const { colors } = useTheme();

  return (
    // Verrouillage (N2) : seulement une fois connecté ; il couvre tous les écrans de l'app.
    <LockProvider>
      {/* Le toast vit au-dessus de tous les écrans : il reste visible après un retour (suppression depuis la fiche). */}
      <ToastProvider>
        {/* Rappels (N1) : seulement une fois connecté ; la déconnexion les annule. */}
        <RemindersProvider>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="subscription-form" options={{ presentation: 'modal' }} />
            <Stack.Screen name="subscription/[id]" />
          </Stack>
        </RemindersProvider>
      </ToastProvider>
    </LockProvider>
  );
}
