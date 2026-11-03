import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { signOut } from '@/lib/auth';

export default function ProfileScreen() {
  const { session } = useSession();
  const user = session?.user;

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.field}>
          <AppText variant="label" color={Colors.inkMuted}>
            E-mail
          </AppText>
          <AppText variant="bodyLg">{user?.email}</AppText>
        </View>
        {user ? (
          <View style={styles.field}>
            <AppText variant="label" color={Colors.inkMuted}>
              Compte créé le
            </AppText>
            <AppText variant="bodyLg">{format(parseISO(user.created_at), 'd MMMM yyyy', { locale: fr })}</AppText>
          </View>
        ) : null}
      </View>

      <Button label="Se déconnecter" variant="danger" onPress={signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: Spacing[6],
    padding: Spacing[4],
    backgroundColor: Colors.surface,
  },
  card: {
    gap: Spacing[4],
    padding: Spacing[4],
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.surfaceRaised,
  },
  field: {
    gap: Spacing[1],
  },
});
