import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { size, space } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-large-text';
import { useTheme } from '@/hooks/use-theme';
import { signUp } from '@/lib/auth';
import {
  validateEmail,
  validateFirstName,
  validateLastName,
  validateNewPassword,
  validatePasswordConfirmation,
} from '@/lib/validation';

type Errors = {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmation?: string;
  form?: string;
};

export default function SignUpScreen() {
  const { colors } = useTheme();
  const large = useLargeText();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    const passwordError = validateNewPassword(password);
    const nextErrors: Errors = {
      firstName: validateFirstName(firstName),
      lastName: validateLastName(lastName),
      email: validateEmail(email),
      password: passwordError,
      confirmation: passwordError ? undefined : validatePasswordConfirmation(password, confirmation),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    const failure = await signUp({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
    });
    if (failure) setErrors({ [failure.field]: failure.message });
    setSubmitting(false);
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <AppText variant="titleLg" role="heading">
              Créer un compte
            </AppText>
            <AppText color={colors.inkMuted}>Quelques infos et tes abonnements seront en orbite.</AppText>
          </View>

          {/* Texte très agrandi : Prénom et Nom l'un sous l'autre. */}
          <View style={large ? styles.column : styles.row}>
            <View style={large ? null : styles.half}>
              <TextField
                label="Prénom"
                value={firstName}
                onChangeText={setFirstName}
                error={errors.firstName}
                autoComplete="given-name"
              />
            </View>
            <View style={large ? null : styles.half}>
              <TextField
                label="Nom"
                value={lastName}
                onChangeText={setLastName}
                error={errors.lastName}
                autoComplete="family-name"
              />
            </View>
          </View>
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
            help="6 caractères minimum."
            secureTextEntry
            autoComplete="new-password"
          />
          <TextField
            label="Confirmation du mot de passe"
            value={confirmation}
            onChangeText={setConfirmation}
            error={errors.confirmation}
            secureTextEntry
            autoComplete="new-password"
          />

          {errors.form ? (
            <AppText variant="caption" color={colors.danger}>
              {errors.form}
            </AppText>
          ) : null}

          <Button label="Créer mon compte" onPress={handleSubmit} status={submitting ? 'busy' : undefined} />

          <View style={styles.switch}>
            <AppText color={colors.inkMuted}>Déjà un compte ?</AppText>
            <Link href="/sign-in" replace asChild>
              <Pressable role="link" style={styles.link}>
                <AppText variant="bodyLg">Connecte-toi</AppText>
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
  row: {
    flexDirection: 'row',
    gap: space[3],
  },
  half: {
    flex: 1,
  },
  column: {
    gap: space[4],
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
