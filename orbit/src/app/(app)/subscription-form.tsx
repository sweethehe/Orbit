import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { SegmentedControl } from '@/components/segmented-control';
import { SubscriptionIcon } from '@/components/subscription-icon';
import { TagSheet } from '@/components/tag-sheet';
import { TextField } from '@/components/text-field';
import { ToastHost, useToast } from '@/components/toast';
import { firstFreeTagColor, fonts, motion, radius, size, space, tagColor } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-large-text';
import { useProfile } from '@/hooks/use-profile';
import { useReminders } from '@/hooks/use-reminders';
import { useSubscriptionActions } from '@/hooks/use-subscription-actions';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, monthlyCost, monthlyTotal, reminder, totalAfterLine } from '@/lib/billing';
import { createSubscription, deleteSubscription, fetchSubscription, updateSubscription } from '@/lib/subscriptions';
import { addedMessage, editedMessage } from '@/lib/toast-messages';
import {
  normalizeWebsite,
  parsePrice,
  validateManageUrl,
  validatePrice,
  validateSubscriptionName,
  validateWebsite,
} from '@/lib/validation';
import type { BillingCycle } from '@/types/database';

// Suggestions de la maquette : un appui remplit le nom, le site et le prix.
const POPULAR = [
  { name: 'Netflix', website: 'netflix.com', price: '13,49' },
  { name: 'Disney+', website: 'disneyplus.com', price: '5,99' },
  { name: 'Navigo', website: 'iledefrance-mobilites.fr', price: '88,80' },
  { name: 'iCloud+', website: 'icloud.com', price: '2,99' },
];

const CYCLES: { value: BillingCycle; label: string }[] = [
  { value: 'monthly', label: 'Mensuel' },
  { value: 'yearly', label: 'Annuel' },
];

export default function SubscriptionFormScreen() {
  const { colors } = useTheme();
  const large = useLargeText();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [sheetHeight, setSheetHeight] = useState(0);
  const { subscriptions, tags, refresh } = useSubscriptions();
  // Avec un identifiant, le formulaire modifie cet abonnement (« Modifier l'abonnement ») ; sans, il en crée un.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = Boolean(id);
  const { showToast } = useToast();
  const { undo, failed } = useSubscriptionActions();
  const { budget } = useProfile();
  const { offerAfterFirstAdd } = useReminders();

  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [priceText, setPriceText] = useState('');
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [isTrial, setIsTrial] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [tagId, setTagId] = useState<string | null>(null);
  const [manageUrl, setManageUrl] = useState('');
  const [showIosCalendar, setShowIosCalendar] = useState(false);
  const [creatingTag, setCreatingTag] = useState(false);
  // « tried » : appui sur Ajouter ; « touched » : le champ a été quitté.
  const [tried, setTried] = useState(false);
  const [touched, setTouched] = useState({ price: false, website: false, manageUrl: false });
  const [submitting, setSubmitting] = useState(false);
  // Enregistrement réussi : le bouton montre une coche 400 ms avant que la feuille se ferme.
  const [saved, setSaved] = useState(false);
  const reduced = useReducedMotion();
  const [formError, setFormError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(!id);

  // Modification : on charge l'abonnement une fois, puis on préremplit chaque champ.
  useEffect(() => {
    if (!id) return;
    fetchSubscription(id)
      .then((sub) => {
        if (!sub) return;
        setName(sub.name);
        setWebsite(sub.website ?? '');
        // « 13,49 » : la virgule française, comme si l'utilisatrice l'avait tapé.
        setPriceText(sub.price.toFixed(2).replace('.', ','));
        setCycle(sub.billing_cycle);
        setIsTrial(sub.is_trial);
        setStartDate(parseISO(sub.start_date));
        setTagId(sub.tag_id);
        setManageUrl(sub.manage_url ?? '');
        setLoaded(true);
      })
      .catch((error) => setFormError(error instanceof Error ? error.message : String(error)));
  }, [id]);

  const nameError = validateSubscriptionName(name, subscriptions, id);
  const priceError = validatePrice(priceText);
  const websiteError = validateWebsite(website);
  const manageUrlError = validateManageUrl(manageUrl);
  const price = parsePrice(priceText);
  const domain = website.trim() && !websiteError ? normalizeWebsite(website) : null;
  const tagColorId = tags.find((tag) => tag.id === tagId)?.color ?? null;
  const startDay = format(startDate, 'yyyy-MM-dd');
  const added = price
    ? monthlyCost({ price, billing_cycle: cycle, start_date: startDay, is_paused: false, is_trial: isTrial })
    : 0;
  // En modification, l'ancien coût de l'abonnement est retiré du total avant d'ajouter le nouveau.
  const totalAfter = monthlyTotal(subscriptions.filter((sub) => sub.id !== id)) + added;
  const trialRunning = isTrial && reminder({ billing_cycle: cycle, start_date: startDay, is_trial: true }).trial;
  const afterLine = price
    ? totalAfterLine({ after: totalAfter, budget, price, billingCycle: cycle, trialEnd: trialRunning ? startDate : null })
    : null;
  const dateText = format(startDate, 'EEEE d MMMM yyyy', { locale: fr });
  const dateLabel = `${daysUntil(startDate) === 0 ? 'Aujourd’hui · ' : ''}${dateText.charAt(0).toUpperCase()}${dateText.slice(1)}`;
  const dateTitle = isTrial ? 'Fin de l’essai' : 'Premier prélèvement';

  function openCalendar() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: startDate,
        mode: 'date',
        onValueChange: (_event, date) => setStartDate(date),
      });
    } else {
      setShowIosCalendar((shown) => !shown);
    }
  }

  async function handleSubmit() {
    setTried(true);
    if (nameError || priceError || websiteError || manageUrlError || price === null) return;

    setSubmitting(true);
    const input = {
      name: name.trim(),
      price,
      billing_cycle: cycle,
      start_date: startDay,
      tag_id: tagId,
      website: domain,
      is_trial: isTrial,
      manage_url: manageUrl.trim() || null,
    };
    try {
      if (id) {
        await updateSubscription(id, input);
        showToast({ message: editedMessage(input) });
      } else {
        const created = await createSubscription(input);
        showToast({
          message: addedMessage(created),
          action: { label: 'Annuler', onPress: () => undo(() => deleteSubscription(created.id)) },
        });
        if (subscriptions.length === 0) offerAfterFirstAdd();
      }
      // Avec « Réduire les animations », pas de coche : la feuille se ferme tout de suite.
      if (!reduced) {
        setSaved(true);
        await new Promise((resolve) => setTimeout(resolve, motion.saveCheck));
      }
      router.back();
    } catch {
      // Le formulaire reste ouvert avec ce qui a été saisi.
      setSubmitting(false);
      failed(handleSubmit);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.surface }]}
      behavior="padding"
      // Sur iOS, la feuille commence sous le haut de l'écran : sans ce décalage, le calcul croit le
      // formulaire plus haut qu'il n'est et le clavier recouvre le bas du bouton.
      keyboardVerticalOffset={Platform.OS === 'ios' && sheetHeight ? windowHeight - sheetHeight : 0}
      onLayout={(event) => setSheetHeight(event.nativeEvent.layout.height)}>
      <View style={[styles.handle, { backgroundColor: colors.lineStrong }]} />
      <View style={styles.header}>
        <AppText style={[styles.title, styles.flex]} role="heading">
          {editing ? 'Modifier l’abonnement' : 'Nouvel abonnement'}
        </AppText>
        <Pressable
          role="button"
          aria-label="Fermer"
          onPress={() => router.back()}
          style={[styles.close, { backgroundColor: colors.surfaceSunken }]}>
          <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} tintColor={colors.ink} size={18} />
        </Pressable>
      </View>

      <View style={styles.body}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.group}>
          <TextField
            label="Nom du service"
            testID="subscription-name"
            placeholder="ex. Deezer"
            value={name}
            onChangeText={setName}
            error={tried ? nameError : undefined}
            maxLength={50}
          />
          <View style={styles.wrap}>
            <AppText variant="caption" color={colors.inkMuted}>
              Populaires :
            </AppText>
            {POPULAR.map((item) => (
              <Chip
                key={item.name}
                label={item.name}
                small
                onPress={() => {
                  setName(item.name);
                  setWebsite(item.website);
                  setPriceText(item.price);
                }}
              />
            ))}
          </View>
        </View>

        <TextField
          label="Site du service (optionnel)"
          placeholder="deezer.com"
          value={website}
          onChangeText={setWebsite}
          onBlur={() => setTouched((t) => ({ ...t, website: true }))}
          error={tried || touched.website ? websiteError : undefined}
          help={
            domain
              ? `Icône récupérée depuis ${domain}. Sans lien, on garde l’initiale.`
              : 'On récupère l’icône du site. Sans lien, on garde l’initiale.'
          }
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          leading={<SubscriptionIcon key={domain ?? ''} name={name || '?'} website={domain} tagColorId={tagColorId} small />}
        />

        {/* Texte très agrandi : Prix et Fréquence l'un sous l'autre. */}
        <View style={large ? styles.group : styles.row}>
          <View style={large ? null : styles.half}>
            <TextField
              label="Prix"
              testID="subscription-price"
              placeholder="0,00"
              value={priceText}
              onChangeText={setPriceText}
              onBlur={() => setTouched((t) => ({ ...t, price: true }))}
              keyboardType="decimal-pad"
              trailing={
                <AppText variant="bodyLg" color={colors.inkMuted} style={styles.euro}>
                  €
                </AppText>
              }
            />
          </View>
          <View style={[!large && styles.half, styles.group]}>
            <AppText variant="label" color={colors.inkMuted}>
              Fréquence
            </AppText>
            <SegmentedControl options={CYCLES} value={cycle} onChange={setCycle} label="Fréquence" />
          </View>
        </View>
        {(tried || touched.price) && priceError ? (
          <AppText variant="caption" color={colors.danger} style={styles.priceError}>
            {priceError}
          </AppText>
        ) : null}

        <Pressable
          role="checkbox"
          aria-checked={isTrial}
          onPress={() => setIsTrial((on) => !on)}
          style={styles.checkRow}>
          <View
            style={[
              styles.check,
              { borderColor: isTrial ? colors.ink : colors.lineStrong, backgroundColor: isTrial ? colors.ink : colors.surfaceRaised },
            ]}>
            {isTrial ? <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={colors.surface} size={14} /> : null}
          </View>
          <View style={styles.checkText}>
            <AppText variant="bodyLg">Essai gratuit</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              Orbit te prévient avant la fin de l’essai.
            </AppText>
          </View>
        </Pressable>

        <View style={styles.group}>
          <AppText variant="label" color={colors.inkMuted}>
            {dateTitle}
          </AppText>
          <Pressable
            role="button"
            aria-label={`${dateTitle} : ${dateLabel}. Ouvrir le calendrier`}
            onPress={openCalendar}
            style={({ pressed }) => [
              styles.dateButton,
              { borderColor: colors.lineStrong, backgroundColor: pressed ? colors.surfaceSunken : colors.surfaceRaised },
            ]}>
            <SymbolView name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }} tintColor={colors.inkMuted} size={18} />
            <AppText variant="bodyLg" style={styles.flex}>
              {dateLabel}
            </AppText>
          </Pressable>
          {showIosCalendar ? (
            <DateTimePicker
              value={startDate}
              mode="date"
              display="inline"
              accentColor={colors.ink}
              onValueChange={(_event, date) => setStartDate(date)}
            />
          ) : null}
        </View>

        <View style={styles.group}>
          <AppText variant="label" color={colors.inkMuted}>
            Tag (optionnel)
          </AppText>
          <View style={styles.wrap}>
            <Chip label="Aucun" selected={tagId === null} onPress={() => setTagId(null)} />
            {tags.map((tag) => (
              <Chip
                key={tag.id}
                label={tag.name}
                dotColor={tagColor(tag.color)}
                selected={tagId === tag.id}
                onPress={() => setTagId(tag.id)}
              />
            ))}
            <Chip
              label="Nouveau tag"
              dashed
              icon={{ ios: 'plus', android: 'add', web: 'add' }}
              onPress={() => setCreatingTag(true)}
            />
          </View>
        </View>

        <TextField
          label="Lien de gestion (facultatif)"
          placeholder="https://…"
          value={manageUrl}
          onChangeText={setManageUrl}
          onBlur={() => setTouched((t) => ({ ...t, manageUrl: true }))}
          error={tried || touched.manageUrl ? manageUrlError : undefined}
          help="La page de ton compte chez le service, pour le gérer ou le résilier."
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {formError ? (
          <AppText variant="caption" color={colors.danger} style={styles.centered}>
            {formError}
          </AppText>
        ) : null}
      </ScrollView>
      {/* Juste au-dessus du bouton d'enregistrement, sans cacher le champ en cours. */}
      <ToastHost bottom={space[3]} errorsOnly />
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + space[2], backgroundColor: colors.surface, borderTopColor: colors.line },
        ]}>
        {/* En orange au-dessus du budget ; l'ajout reste possible. aria-live : lu quand la phrase change. */}
        {afterLine ? (
          <AppText
            variant="label"
            aria-live="polite"
            color={afterLine.over ? colors.warning : colors.inkMuted}
            style={[styles.centered, afterLine.over && styles.bold]}>
            {afterLine.text}
          </AppText>
        ) : null}
        <Button
          label={editing ? 'Enregistrer' : 'Ajouter l’abonnement'}
          onPress={handleSubmit}
          disabled={!loaded}
          status={saved ? 'done' : submitting ? 'busy' : undefined}
        />
      </View>

      {creatingTag ? (
        <TagSheet
          tag={null}
          tags={tags}
          initialColor={firstFreeTagColor(tags.map((tag) => tag.color))}
          usage={0}
          sampleName={name}
          samplePrice={priceText}
          onClose={() => setCreatingTag(false)}
          onSaved={(tag) => {
            // Le tag créé est choisi tout de suite pour cet abonnement.
            setCreatingTag(false);
            setTagId(tag.id);
            refresh();
          }}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    marginTop: space[2],
    borderRadius: radius.pill,
    opacity: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    justifyContent: 'space-between',
    paddingHorizontal: space[5],
    paddingVertical: space[2],
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
  },
  close: {
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: 18,
    paddingHorizontal: space[5],
    paddingTop: space[2],
    paddingBottom: space[5],
  },
  group: {
    gap: 6,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: space[3],
  },
  half: {
    flex: 1,
  },
  euro: {
    marginRight: space[3],
  },
  priceError: {
    marginTop: -12,
  },
  checkRow: {
    minHeight: size.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    flex: 1,
  },
  dateButton: {
    minHeight: size.field,
    paddingVertical: space[2],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderRadius: radius.md,
  },
  centered: {
    textAlign: 'center',
  },
  bold: {
    fontFamily: fonts.sansBold,
  },
  footer: {
    gap: space[2],
    paddingTop: space[3],
    paddingHorizontal: space[5],
    borderTopWidth: 1,
  },
});
