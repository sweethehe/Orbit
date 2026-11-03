import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { SegmentedControl } from '@/components/segmented-control';
import { SubscriptionIcon } from '@/components/subscription-icon';
import { TextField } from '@/components/text-field';
import { Colors, Fonts, Radius, Spacing, TouchMin } from '@/constants/theme';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { formatEuro, monthlyTotal } from '@/lib/billing';
import { createSubscription } from '@/lib/subscriptions';
import {
  normalizeWebsite,
  parsePrice,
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
  const insets = useSafeAreaInsets();
  const { subscriptions, tags } = useSubscriptions();

  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [priceText, setPriceText] = useState('');
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [startDate, setStartDate] = useState(new Date());
  const [tagId, setTagId] = useState<string | null>(null);
  const [showIosCalendar, setShowIosCalendar] = useState(false);
  // « tried » : l'utilisatrice a appuyé sur Ajouter ; « touched » : elle a quitté le champ.
  const [tried, setTried] = useState(false);
  const [touched, setTouched] = useState({ price: false, website: false });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const nameError = validateSubscriptionName(name);
  const priceError = validatePrice(priceText);
  const websiteError = validateWebsite(website);
  const price = parsePrice(priceText);
  const domain = website.trim() && !websiteError ? normalizeWebsite(website) : null;
  const tagColor = tags.find((tag) => tag.id === tagId)?.color ?? null;
  const totalAfter = monthlyTotal(subscriptions) + (price ? (cycle === 'monthly' ? price : price / 12) : 0);
  const dateLabel = format(startDate, 'EEEE d MMMM yyyy', { locale: fr });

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
    if (nameError || priceError || websiteError || price === null) return;

    setSubmitting(true);
    setFormError(null);
    try {
      await createSubscription({
        name: name.trim(),
        price,
        billing_cycle: cycle,
        start_date: format(startDate, 'yyyy-MM-dd'),
        tag_id: tagId,
        website: domain,
      });
      router.back();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : String(error));
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.handle} />
      <View style={styles.header}>
        <AppText style={styles.title}>Nouvel abonnement</AppText>
        <Pressable role="button" aria-label="Fermer" onPress={() => router.back()} style={styles.close}>
          <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} tintColor={Colors.ink} size={18} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.group}>
          <TextField
            label="Nom du service"
            placeholder="ex. Deezer"
            value={name}
            onChangeText={setName}
            error={tried ? nameError : undefined}
            maxLength={50}
          />
          <View style={styles.wrap}>
            <AppText variant="caption" color={Colors.inkMuted}>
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
          leading={<SubscriptionIcon key={domain ?? ''} name={name || '?'} website={domain} tagColor={tagColor} small />}
        />

        <View style={styles.row}>
          <View style={styles.half}>
            <TextField
              label="Prix"
              placeholder="0,00"
              value={priceText}
              onChangeText={setPriceText}
              onBlur={() => setTouched((t) => ({ ...t, price: true }))}
              keyboardType="decimal-pad"
              trailing={
                <AppText variant="bodyLg" color={Colors.inkMuted}>
                  €
                </AppText>
              }
            />
          </View>
          <View style={[styles.half, styles.group]}>
            <AppText variant="label" color={Colors.inkMuted}>
              Fréquence
            </AppText>
            <SegmentedControl options={CYCLES} value={cycle} onChange={setCycle} label="Fréquence" />
          </View>
        </View>
        {(tried || touched.price) && priceError ? (
          <AppText variant="caption" color={Colors.danger} style={styles.priceError}>
            {priceError}
          </AppText>
        ) : null}

        <View style={styles.group}>
          <AppText variant="label" color={Colors.inkMuted}>
            Date du premier prélèvement
          </AppText>
          <Pressable
            role="button"
            aria-label={`Date du premier prélèvement : ${dateLabel}. Ouvrir le calendrier`}
            onPress={openCalendar}
            style={({ pressed }) => [styles.dateButton, pressed && styles.datePressed]}>
            <SymbolView name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }} tintColor={Colors.inkMuted} size={18} />
            <AppText variant="bodyLg">{dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)}</AppText>
          </Pressable>
          {showIosCalendar ? (
            <DateTimePicker
              value={startDate}
              mode="date"
              display="inline"
              accentColor={Colors.ink}
              themeVariant="light"
              onValueChange={(_event, date) => setStartDate(date)}
            />
          ) : null}
        </View>

        <View style={styles.group}>
          <AppText variant="label" color={Colors.inkMuted}>
            Tag (optionnel)
          </AppText>
          <View style={styles.wrap}>
            <Chip label="Aucun" selected={tagId === null} onPress={() => setTagId(null)} />
            {tags.map((tag) => (
              <Chip
                key={tag.id}
                label={tag.name}
                dotColor={tag.color}
                selected={tagId === tag.id}
                onPress={() => setTagId(tag.id)}
              />
            ))}
          </View>
        </View>

        {price ? (
          <AppText variant="caption" color={Colors.inkMuted} style={styles.after}>
            {'Ton total passera à '}
            <AppText variant="caption" style={styles.bold}>
              {formatEuro(totalAfter)}
            </AppText>
            {' par mois'}
          </AppText>
        ) : null}

        {formError ? (
          <AppText variant="caption" color={Colors.danger} style={styles.after}>
            {formError}
          </AppText>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing[2] }]}>
        <Button label="Ajouter l’abonnement" onPress={handleSubmit} disabled={submitting} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    marginTop: Spacing[2],
    borderRadius: Radius.pill,
    backgroundColor: Colors.lineStrong,
    opacity: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing[5],
    paddingVertical: Spacing[2],
  },
  title: {
    fontFamily: Fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 28,
  },
  close: {
    width: TouchMin,
    height: TouchMin,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSunken,
  },
  content: {
    gap: 18,
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[2],
    paddingBottom: Spacing[5],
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
    gap: Spacing[3],
  },
  half: {
    flex: 1,
  },
  priceError: {
    marginTop: -12,
  },
  dateButton: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    paddingHorizontal: Spacing[4],
    borderWidth: 1,
    borderColor: Colors.lineStrong,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceRaised,
  },
  datePressed: {
    backgroundColor: Colors.surfaceSunken,
  },
  after: {
    textAlign: 'center',
  },
  bold: {
    fontFamily: Fonts.sansBold,
    color: Colors.ink,
  },
  footer: {
    paddingTop: Spacing[3],
    paddingHorizontal: Spacing[5],
    backgroundColor: Colors.surface,
  },
});
