import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { radius, size, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getSignInNotice, signIn } from '@/lib/auth';
import { validateEmail, validatePassword } from '@/lib/validation';

type Errors = { email?: string; password?: string; form?: string };

export default function SignInScreen() {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  // « Ton compte a été supprimé. » quand on arrive ici juste après une suppression (doc 17).
  const [notice] = useState(getSignInNotice);

  async function handleSubmit() {
    const nextErrors: Errors = { email: validateEmail(email), password: validatePassword(password) };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    const failure = await signIn(email.trim(), password);
    if (failure) setErrors({ [failure.field]: failure.message });
    setSubmitting(false);
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <AppText variant="titleLg" role="heading">
              Connexion
            </AppText>
            <AppText color={colors.inkMuted}>Content de te revoir. Connecte-toi pour retrouver tes abonnements.</AppText>
          </View>

          {notice ? (
            <View role="alert" style={[styles.notice, { backgroundColor: colors.bubble }]}>
              <AppText color={colors.bubbleInk}>{notice}</AppText>
            </View>
          ) : null}

          <TextField
            label="E-mail"
            testID="sign-in-email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <TextField
            label="Mot de passe"
            testID="sign-in-password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            autoComplete="current-password"
          />

          {errors.form ? (
            <AppText variant="caption" color={colors.danger}>
              {errors.form}
            </AppText>
          ) : null}

          <Button label="Se connecter" onPress={handleSubmit} status={submitting ? 'busy' : undefined} />

          <View style={styles.switch}>
            <AppText color={colors.inkMuted}>Pas encore de compte ?</AppText>
            <Link href="/sign-up" replace asChild>
              <Pressable role="link" style={styles.link}>
                <AppText variant="bodyLg">Crée ton compte</AppText>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    gap: space[4],
    paddingTop: space[8],
    paddingBottom: space[6],
  },
  intro: {
    gap: 6,
    marginBottom: space[2],
  },
  notice: {
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
  },
  switch: {
    alignItems: 'center',
    marginTop: space[2],
  },
  link: {
    minHeight: size.touchMin,
    paddingHorizontal: space[4],
    justifyContent: 'center',
  },
});
