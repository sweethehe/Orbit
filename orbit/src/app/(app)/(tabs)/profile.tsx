import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { radius, space } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { useTheme } from '@/hooks/use-theme';
import { signOut } from '@/lib/auth';

// Version minimale ; le profil complet de la maquette arrive à l'étape 14.
export default function ProfileScreen() {
  const { colors } = useTheme();
  const { session } = useSession();
  const user = session?.user;
  const fullName = [user?.user_metadata.first_name, user?.user_metadata.last_name].filter(Boolean).join(' ');

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.surface }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.titleBlock}>
          <AppText variant="titleLg" role="heading">
            Compte et paramètres
          </AppText>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
          {fullName ? (
            <View style={styles.field}>
              <AppText variant="label" color={colors.inkMuted}>
                Nom
              </AppText>
              <AppText variant="bodyLg">{fullName}</AppText>
            </View>
          ) : null}
          <View style={styles.field}>
            <AppText variant="label" color={colors.inkMuted}>
              E-mail
            </AppText>
            <AppText variant="bodyLg">{user?.email}</AppText>
          </View>
          {user ? (
            <View style={styles.field}>
              <AppText variant="label" color={colors.inkMuted}>
                Compte créé le
              </AppText>
              <AppText variant="bodyLg">{format(parseISO(user.created_at), 'd MMMM yyyy', { locale: fr })}</AppText>
            </View>
          ) : null}
        </View>

        <Button label="Se déconnecter" variant="danger" onPress={signOut} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: space[6],
    paddingHorizontal: space[5],
    paddingBottom: space[6],
  },
  titleBlock: {
    minHeight: 60,
    justifyContent: 'center',
  },
  card: {
    gap: space[4],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  field: {
    gap: space[1],
  },
});
