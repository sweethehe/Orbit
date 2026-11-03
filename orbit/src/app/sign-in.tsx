import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { Colors, Spacing, TouchMin } from '@/constants/theme';
import { signIn } from '@/lib/auth';
import { validateEmail } from '@/lib/validation';

type Errors = { email?: string; password?: string };

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    const nextErrors: Errors = {
      email: validateEmail(email),
      password: password ? undefined : 'Saisissez votre mot de passe.',
    };
    setErrors(nextErrors);
    setFormError(null);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    setFormError(await signIn(email.trim(), password));
    setSubmitting(false);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppText variant="titleLg">Connexion</AppText>

        <TextField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <TextField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          autoComplete="current-password"
        />

        {formError ? (
          <AppText variant="caption" color={Colors.danger}>
            {formError}
          </AppText>
        ) : null}

        <Button label="Se connecter" onPress={handleSubmit} disabled={submitting} />

        <Link href="/sign-up" replace asChild>
          <Pressable style={styles.link}>
            <AppText variant="label" color={Colors.inkMuted}>
              Pas encore de compte ? Inscription
            </AppText>
          </Pressable>
        </Link>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing[4],
    paddingTop: Spacing[8],
  },
  link: {
    minHeight: TouchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
