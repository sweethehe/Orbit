import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { SegmentedControl } from '@/components/segmented-control';
import { TextField } from '@/components/text-field';
import { ToastHost, useToast } from '@/components/toast';
import { fonts, radius, size, space, textScale, type ThemePreference } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-large-text';
import { useLock } from '@/hooks/use-lock';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useProfile } from '@/hooks/use-profile';
import { useReminders } from '@/hooks/use-reminders';
import { useSubscriptionActions } from '@/hooks/use-subscription-actions';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { useTheme } from '@/hooks/use-theme';
import { DELETE_ACCOUNT_ERROR, deleteAccount, signOut, updateProfile } from '@/lib/auth';
import { budgetStatus, monthlyTotal } from '@/lib/billing';
import { ERROR_MESSAGE } from '@/lib/toast-messages';
import { parsePrice, validateBudget } from '@/lib/validation';

const APPEARANCE: { value: ThemePreference; label: string; icon: SymbolViewProps['name'] }[] = [
  { value: 'auto', label: 'Auto', icon: { ios: 'circle.lefthalf.filled', android: 'contrast', web: 'contrast' } },
  { value: 'light', label: 'Clair', icon: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' } },
  { value: 'dark', label: 'Sombre', icon: { ios: 'moon', android: 'dark_mode', web: 'dark_mode' } },
];

const MOMENTS: { key: 'threeDays' | 'dayBefore' | 'sameDay'; label: string }[] = [
  { key: 'threeDays', label: '3 jours avant' },
  { key: 'dayBefore', label: 'La veille' },
  { key: 'sameDay', label: 'Le jour même' },
];

export default function ProfileScreen() {
  const { colors, preference, setPreference, resetPreference } = useTheme();
  const large = useLargeText();
  const profile = useProfile();
  const { subscriptions, tags } = useSubscriptions();
  const { loadExamples, clearList, failed } = useSubscriptionActions();
  const { showToast } = useToast();
  const reminders = useReminders();
  const lock = useLock();
  const onboarding = useOnboarding();
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  // « 150 » ou « 150,50 » : le budget tel qu'il s'écrit dans le champ.
  const [budgetText, setBudgetText] = useState(profile.budget ? String(profile.budget).replace('.', ',') : '');
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const budgetError = validateBudget(budgetText);
  const status = budgetStatus(monthlyTotal(subscriptions), profile.budget);
  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase() || '?';
  const memberSince = profile.createdAt ? format(parseISO(profile.createdAt), 'MMM yyyy', { locale: fr }) : '—';
  const count = subscriptions.length;

  // Enregistré quand on quitte un champ, si quelque chose a changé et que le budget est valide.
  async function save() {
    const monthlyBudget = budgetText.trim() ? parsePrice(budgetText) : null;
    if (budgetError) return;
    const unchanged =
      firstName.trim() === profile.firstName && lastName.trim() === profile.lastName && monthlyBudget === profile.budget;
    if (unchanged) return;
    try {
      await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim(), monthlyBudget });
    } catch {
      failed(save);
    }
  }

  // Réussite : deleteAccount déconnecte, et le garde de navigation ramène sur Connexion.
  // Échec (réseau compris) : le compte et le téléphone restent tels quels.
  async function confirmDeleteAccount() {
    setDeletingAccount(true);
    try {
      await deleteAccount();
    } catch {
      setDeletingAccount(false);
      setConfirmingDelete(false);
      showToast({ message: DELETE_ACCOUNT_ERROR, error: true });
      return;
    }
    resetPreference();
  }

  async function testReminder() {
    try {
      const date = await reminders.sendTest(subscriptions);
      showToast(
        date
          ? { message: `Rappel de test prévu à ${format(date, "H 'h' mm")}` }
          : { message: 'Les notifications sont coupées dans les réglages.', error: true },
      );
    } catch {
      showToast({ message: ERROR_MESSAGE, error: true });
    }
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.surface }]}>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.titleBlock}>
            <AppText variant="label" color={colors.inkMuted}>
              Profil
            </AppText>
            <AppText variant="titleLg" role="heading">
              Compte et paramètres
            </AppText>
          </View>

          <View style={[styles.identity, { backgroundColor: colors.night }]}>
            <View style={[styles.identityTop, large && styles.identityStacked]}>
              <View style={[styles.avatar, { backgroundColor: colors.lime }]}>
                {/* Initiales plafonnées : elles tiennent dans le rond de 56 points. */}
                <AppText color={colors.onLime} style={styles.initials} maxFontSizeMultiplier={textScale.standardMax}>
                  {initials}
                </AppText>
              </View>
              <View style={large ? null : styles.flex}>
                <AppText color={colors.onNight} style={styles.fullName}>
                  {`${profile.firstName} ${profile.lastName}`.trim() || profile.email}
                </AppText>
                {/* Une adresse est un seul mot : avec un texte très agrandi, elle se réduit pour tenir sur sa ligne
                    au lieu d'être coupée au milieu. */}
                <AppText variant="caption" color={colors.onNightMuted} numberOfLines={1} adjustsFontSizeToFit>
                  {profile.email}
                </AppText>
              </View>
            </View>
            <View style={[styles.figures, { borderTopColor: colors.nightLine }]}>
              <Figure value={String(count)} label={count > 1 ? 'abonnements' : 'abonnement'} />
              <Figure
                value={status ? `${status.percent} %` : '—'}
                label="du budget"
                color={status && status.over > 0 ? colors.warningOnNight : colors.lime}
              />
              <Figure value={memberSince} label="membre depuis" />
            </View>
          </View>

          <SectionTitle>Apparence</SectionTitle>
          {/* Appliqué tout de suite et gardé sur le téléphone (ThemeProvider, doc 08b). */}
          <SegmentedControl options={APPEARANCE} value={preference} onChange={setPreference} label="Thème" />

          <SectionTitle>Informations</SectionTitle>
          {/* Texte très agrandi : Prénom et Nom l'un sous l'autre. */}
          <View style={large ? styles.column : styles.row}>
            <View style={large ? null : styles.flex}>
              <TextField label="Prénom" value={firstName} onChangeText={setFirstName} onEndEditing={save} autoComplete="given-name" />
            </View>
            <View style={large ? null : styles.flex}>
              <TextField label="Nom" value={lastName} onChangeText={setLastName} onEndEditing={save} autoComplete="family-name" />
            </View>
          </View>
          <TextField
            label="E-mail"
            value={profile.email}
            editable={false}
            aria-readonly
            help="L’e-mail sert à te connecter, il ne se modifie pas ici."
            trailing={<SymbolView name={{ ios: 'lock', android: 'lock', web: 'lock' }} tintColor={colors.inkMuted} size={16} style={styles.lock} />}
          />
          <TextField
            label="Budget mensuel (facultatif)"
            placeholder="ex. 100"
            value={budgetText}
            onChangeText={setBudgetText}
            onEndEditing={save}
            keyboardType="decimal-pad"
            error={budgetError}
            help="Sert à la part du budget et à l’alerte de dépassement."
            trailing={
              <AppText variant="bodyLg" color={colors.inkMuted} style={styles.euro}>
                €
              </AppText>
            }
          />

          <SectionTitle>Rappels</SectionTitle>
          <View style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
            {/* Sans permission, toucher l'interrupteur ouvre la feuille « Ne rate plus aucun prélèvement ». */}
            <Pressable
              role="switch"
              aria-checked={reminders.active}
              onPress={reminders.toggleEnabled}
              style={({ pressed }) => [styles.switchRow, pressed && { backgroundColor: colors.pressed }]}>
              <View style={styles.flex}>
                <AppText variant="bodyLg">Rappels avant prélèvement</AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  Notification à 9 h 00
                </AppText>
              </View>
              <Switch value={reminders.active} onValueChange={reminders.toggleEnabled} aria-hidden />
            </Pressable>
            {reminders.blocked ? (
              <View style={[styles.notice, { backgroundColor: colors.bubble }]}>
                <SymbolView
                  name={{ ios: 'bell.slash', android: 'notifications_off', web: 'notifications_off' }}
                  tintColor={colors.bubbleInk}
                  size={16}
                />
                <AppText variant="label" color={colors.bubbleInk} style={styles.flex}>
                  Les notifications sont coupées dans les réglages.
                </AppText>
              </View>
            ) : null}
            {MOMENTS.map((moment) => {
              const checked = reminders.settings[moment.key];
              return (
                <View key={moment.key}>
                  <View style={[styles.separator, { backgroundColor: colors.line }]} />
                  <Pressable
                    role="checkbox"
                    aria-checked={checked}
                    aria-disabled={!reminders.active}
                    disabled={!reminders.active}
                    onPress={() => reminders.toggleMoment(moment.key)}
                    style={({ pressed }) => [
                      styles.momentRow,
                      !reminders.active && styles.disabled,
                      pressed && { backgroundColor: colors.pressed },
                    ]}>
                    <View
                      style={[
                        styles.check,
                        { borderColor: checked ? colors.ink : colors.lineStrong, backgroundColor: checked ? colors.ink : colors.surfaceRaised },
                      ]}>
                      {checked ? (
                        <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={colors.surface} size={14} />
                      ) : null}
                    </View>
                    <AppText>{moment.label}</AppText>
                  </Pressable>
                </View>
              );
            })}
            {/* Outil de démonstration, hors cahier des charges : un rappel à la prochaine minute pleine. */}
            <View style={[styles.separator, { backgroundColor: colors.line }]} />
            <ActionRow
              icon={{ ios: 'bell.badge', android: 'notifications_active', web: 'notifications_active' }}
              label="Tester un rappel"
              onPress={testReminder}
            />
          </View>

          <SectionTitle>Sécurité</SectionTitle>
          <View style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
            {/* Allumer ouvre la feuille « Garde tes abonnements pour toi », puis Face ID ; éteindre ne demande rien. */}
            <Pressable
              role="switch"
              aria-checked={lock.enabled}
              aria-disabled={!lock.available}
              disabled={!lock.available}
              onPress={lock.toggle}
              style={({ pressed }) => [styles.switchRow, pressed && { backgroundColor: colors.pressed }]}>
              <View style={styles.flex}>
                <AppText variant="bodyLg" style={!lock.available && styles.disabled}>
                  {Platform.OS === 'ios' ? 'Verrouiller avec Face ID' : 'Verrouiller avec l’empreinte'}
                </AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {lock.available
                    ? 'Demandé à l’ouverture et après 30 s en arrière-plan.'
                    : Platform.OS === 'ios'
                      ? 'Configure Face ID ou une empreinte dans les réglages du téléphone.'
                      : 'Configure une empreinte dans les réglages du téléphone.'}
                </AppText>
              </View>
              <Switch value={lock.enabled} onValueChange={lock.toggle} disabled={!lock.available} aria-hidden />
            </Pressable>
          </View>

          <SectionTitle>Données</SectionTitle>
          <View style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
            <ActionRow
              icon={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
              label="Charger les exemples"
              onPress={() => loadExamples(tags, subscriptions)}
            />
            <View style={[styles.separator, styles.separatorIndented, { backgroundColor: colors.line }]} />
            <ActionRow
              icon={{ ios: 'trash', android: 'delete', web: 'delete' }}
              label="Vider la liste"
              danger
              onPress={() => {
                if (count > 0) setConfirmingClear(true);
              }}
            />
            <View style={[styles.separator, styles.separatorIndented, { backgroundColor: colors.line }]} />
            <ActionRow
              icon={{ ios: 'play.rectangle', android: 'slideshow', web: 'slideshow' }}
              label="Revoir la présentation"
              onPress={onboarding.replay}
            />
          </View>

          <View style={styles.logout}>
            <Button label="Se déconnecter" variant="secondary" onPress={signOut} />
          </View>
          <Button label="Supprimer mon compte" variant="danger" onPress={() => setConfirmingDelete(true)} />
          <AppText variant="caption" color={colors.inkMuted} style={styles.version}>
            Orbit 1.0.0
          </AppText>
        </ScrollView>
      </KeyboardAvoidingView>

      <ToastHost bottom={space[3]} />

      <Modal visible={confirmingClear} transparent animationType="fade" onRequestClose={() => setConfirmingClear(false)}>
        <ConfirmDialog
          title="Vider la liste ?"
          message={`${count} ${count > 1 ? 'abonnements seront supprimés' : 'abonnement sera supprimé'}. Tes tags restent. Tu pourras annuler pendant 5 secondes.`}
          confirmLabel="Vider"
          onCancel={() => setConfirmingClear(false)}
          onConfirm={() => {
            setConfirmingClear(false);
            clearList(subscriptions);
          }}
        />
      </Modal>

      {/* Pendant la suppression, la fenêtre ne se ferme pas : la demande est déjà partie. */}
      <Modal
        visible={confirmingDelete}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deletingAccount) setConfirmingDelete(false);
        }}>
        <ConfirmDialog
          title="Supprimer ton compte ?"
          message="C’est définitif. Ton compte, tes abonnements et tes tags seront effacés, et tes rappels annulés. Ça ne résilie rien chez les services."
          confirmLabel="Supprimer"
          busy={deletingAccount}
          onCancel={() => {
            if (!deletingAccount) setConfirmingDelete(false);
          }}
          onConfirm={confirmDeleteAccount}
        />
      </Modal>
    </SafeAreaView>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <AppText variant="titleMd" role="heading" style={styles.sectionTitle}>
      {children}
    </AppText>
  );
}

function Figure({ value, label, color }: { value: string; label: string; color?: string }) {
  const { colors } = useTheme();
  return (
    // Lu d'une traite : « 7 abonnements », « 45 % du budget », « membre depuis oct. 2026 ».
    <View accessible aria-label={label === 'membre depuis' ? `${label} ${value}` : `${value} ${label}`}>
      <AppText color={color ?? colors.onNight} style={styles.figureValue}>
        {value}
      </AppText>
      <AppText variant="caption" color={colors.onNightMuted}>
        {label}
      </AppText>
    </View>
  );
}

function ActionRow({
  icon,
  label,
  onPress,
  danger = false,
}: {
  icon: SymbolViewProps['name'];
  label: string;
  onPress?: () => void;
  danger?: boolean;
}) {
  const { colors } = useTheme();
  const tint = danger ? colors.danger : colors.ink;
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.actionRow, pressed && { backgroundColor: colors.pressed }]}>
      <SymbolView name={icon} tintColor={tint} size={18} />
      <AppText variant="bodyLg" color={tint}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    gap: space[3],
    paddingHorizontal: space[5],
    paddingBottom: space[8] + size.toast,
  },
  titleBlock: {
    minHeight: 64,
    justifyContent: 'center',
    gap: 2,
  },
  identity: {
    padding: space[5],
    borderRadius: radius.lg,
  },
  identityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  identityStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  avatar: {
    width: size.detailTile,
    height: size.detailTile,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    lineHeight: 24,
  },
  fullName: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 26,
  },
  // flexWrap : avec un texte agrandi, un chiffre passe à la ligne au lieu de sortir de la carte.
  figures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: space[4],
    rowGap: space[3],
    justifyContent: 'space-between',
    marginTop: space[4],
    paddingTop: 14,
    borderTopWidth: 1,
  },
  figureValue: {
    fontFamily: fonts.display,
    fontSize: 17,
    lineHeight: 22,
  },
  sectionTitle: {
    marginTop: space[3],
  },
  row: {
    flexDirection: 'row',
    gap: space[3],
  },
  column: {
    gap: space[3],
  },
  lock: {
    marginRight: space[3],
  },
  euro: {
    marginRight: space[3],
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  switchRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: 10,
    paddingHorizontal: space[4],
  },
  separator: {
    height: 1,
    marginLeft: space[4],
  },
  separatorIndented: {
    marginLeft: 48,
  },
  momentRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
  },
  disabled: {
    opacity: 0.45,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: space[4],
    marginBottom: space[3],
    paddingVertical: 10,
    paddingHorizontal: space[3],
    borderRadius: radius.md,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
  },
  logout: {
    marginTop: space[4],
  },
  version: {
    textAlign: 'center',
  },
});
