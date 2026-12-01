import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { SubscriptionIcon } from '@/components/subscription-icon';
import { TextField } from '@/components/text-field';
import { fonts, radius, size, space, tagColors, type TagColorId } from '@/constants/theme';
import { useSheetMotion } from '@/hooks/use-sheet-motion';
import { useTheme } from '@/hooks/use-theme';
import { createTag, deleteTag, updateTag } from '@/lib/tags';
import { validateTagName } from '@/lib/validation';
import type { Tag } from '@/types/database';

type TagSheetProps = {
  // null : création (« Nouveau tag ») ; sinon le tag à modifier.
  tag: Tag | null;
  tags: Tag[];
  // Couleur cochée à l'ouverture d'une création.
  initialColor?: TagColorId;
  // Nombre d'abonnements qui portent ce tag, annoncé avant la suppression.
  usage: number;
  onClose: () => void;
  onSaved: (tag: Tag) => void;
  onDeleted?: () => void;
  // Nom et prix saisis dans le formulaire, repris par la ligne d'exemple de l'aperçu.
  sampleName?: string;
  samplePrice?: string;
};

const COLOR_IDS = Object.keys(tagColors) as TagColorId[];

export function TagSheet({
  tag,
  tags,
  initialColor = 'indigo',
  usage,
  onClose,
  onSaved,
  onDeleted,
  sampleName,
  samplePrice,
}: TagSheetProps) {
  const { colors } = useTheme();
  const { sheetStyle, close } = useSheetMotion();
  const dismiss = () => close(onClose);
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(tag?.name ?? '');
  const [color, setColor] = useState<TagColorId>((tag?.color as TagColorId | undefined) ?? initialColor);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const nameError = validateTagName(name, tags, tag?.id);
  // « Nom vide » n'apparaît qu'après un essai ; un doublon ou un nom trop long, dès la frappe.
  const showNameError = nameError && (tried || nameError !== 'Donne un nom au tag.') ? nameError : undefined;
  const title = tag ? 'Modifier le tag' : 'Nouveau tag';
  const trimmed = name.trim();
  const tagLabel = trimmed || 'Nom du tag';
  const exampleName = sampleName?.trim() || 'Ton abonnement';
  const exampleAmount = `${samplePrice?.trim() || '9,99'}\u00a0€`;

  async function handleSave() {
    setTried(true);
    if (nameError) return;
    setBusy(true);
    setSaveError(null);
    try {
      if (tag) {
        await updateTag(tag.id, { name: trimmed, color });
        onSaved({ ...tag, name: trimmed, color });
      } else {
        onSaved(await createTag({ name: trimmed, color }));
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error));
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!tag) return;
    setBusy(true);
    try {
      await deleteTag(tag.id);
      onDeleted?.();
    } catch (error) {
      setConfirming(false);
      setSaveError(error instanceof Error ? error.message : String(error));
      setBusy(false);
    }
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={dismiss} statusBarTranslucent navigationBarTranslucent>
      {/* Pendant la confirmation de suppression, la feuille est cachée au lecteur d'écran : il ne lit que la fenêtre. */}
      <KeyboardAvoidingView behavior="padding" style={styles.root} aria-hidden={confirming}>
        {/* Toucher le fond ferme la feuille. Caché au lecteur d'écran, qui a le bouton « Fermer » : sinon ce fond,
            qui couvre tout l'écran, était lu en premier. */}
        <Pressable aria-hidden onPress={dismiss} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
        <Animated.View
          role="dialog"
          aria-label={title}
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + space[2] + size.sheetBounce }, sheetStyle]}>
          <View style={[styles.handle, { backgroundColor: colors.lineStrong }]} />
          <View style={styles.header}>
            <AppText style={[styles.title, styles.flex]} role="heading">
              {title}
            </AppText>
            <Pressable
              role="button"
              aria-label="Fermer"
              onPress={dismiss}
              style={[styles.close, { backgroundColor: colors.surfaceSunken }]}>
              <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} tintColor={colors.ink} size={18} />
            </Pressable>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <TextField
              label="Nom du tag"
              placeholder="ex. Streaming"
              value={name}
              onChangeText={(text) => {
                setName(text);
                setSaveError(null);
              }}
              maxLength={40}
              error={showNameError}
              help={`${trimmed.length} / 30`}
            />

            <View style={styles.group}>
              <AppText variant="label" color={colors.inkMuted}>
                Couleur
              </AppText>
              <View role="radiogroup" aria-label="Couleur" style={styles.swatches}>
                {COLOR_IDS.map((id) => {
                  const selected = id === color;
                  return (
                    <Pressable
                      key={id}
                      role="radio"
                      aria-checked={selected}
                      aria-label={tagColors[id].label}
                      onPress={() => setColor(id)}
                      style={styles.swatchCell}>
                      <View style={[styles.swatchRing, { borderColor: selected ? colors.ink : 'transparent' }]}>
                        <View style={[styles.swatch, { backgroundColor: tagColors[id].color }]}>
                          {selected ? (
                            <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={colors.onTag} size={14} />
                          ) : null}
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Le tag tel qu'il apparaîtra : sa puce sur l'accueil, puis une ligne d'abonnement qui le porte. */}
            <View
              aria-label="Aperçu du tag"
              style={[styles.preview, { backgroundColor: colors.bubble, borderColor: colors.lineStrong }]}>
              <View style={styles.previewHeader}>
                <AppText variant="overline">Aperçu</AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  Ton tag dans l’app
                </AppText>
              </View>
              <View
                style={[styles.previewChip, { backgroundColor: colors.surfaceRaised, borderColor: colors.lineStrong }]}>
                <View style={[styles.dot, { backgroundColor: tagColors[color].color }]} />
                <AppText variant="label">{tagLabel}</AppText>
              </View>
              <View
                style={[styles.previewRow, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
                <SubscriptionIcon name={exampleName} website={null} tagColorId={color} />
                <View style={styles.previewText}>
                  <AppText variant="bodyLg" numberOfLines={1}>
                    {exampleName}
                  </AppText>
                  <View style={styles.previewTag}>
                    <View style={[styles.dot, { backgroundColor: tagColors[color].color }]} />
                    <AppText variant="caption" color={colors.inkMuted} numberOfLines={1}>
                      {tagLabel}
                    </AppText>
                  </View>
                </View>
                <AppText variant="amount">{exampleAmount}</AppText>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            {saveError ? (
              <AppText variant="caption" color={colors.danger} role="alert" style={styles.centered}>
                {saveError}
              </AppText>
            ) : null}
            <Button label={tag ? 'Enregistrer' : 'Créer le tag'} onPress={handleSave} disabled={busy} />
            {tag ? (
              <Pressable
                role="button"
                onPress={() => setConfirming(true)}
                style={({ pressed }) => [styles.delete, pressed && { backgroundColor: colors.dangerSoft }]}>
                <AppText variant="bodyLg" color={colors.danger} style={styles.deleteText}>
                  Supprimer le tag
                </AppText>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>

      {confirming && tag ? (
        <ConfirmDialog
          title={`Supprimer « ${tag.name} » ?`}
          message={
            usage === 0
              ? 'Aucun abonnement n’utilise ce tag.'
              : usage === 1
                ? '1 abonnement passera sans tag. Il reste dans Orbit.'
                : `${usage} abonnements passeront sans tag. Ils restent dans Orbit.`
          }
          confirmLabel="Supprimer"
          busy={busy}
          onCancel={() => setConfirming(false)}
          onConfirm={handleDelete}
        />
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  // La feuille ne dépasse jamais le haut de l'écran : au-delà, son contenu défile (petit écran, clavier ouvert).
  sheet: {
    maxHeight: '94%',
    marginBottom: -size.sheetBounce,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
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
    paddingVertical: 6,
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
  scroll: {
    flexShrink: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    gap: 18,
    paddingHorizontal: space[5],
    paddingTop: space[2],
  },
  group: {
    gap: 6,
  },
  swatches: {
    flexDirection: 'row',
  },
  swatchCell: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Anneau foncé autour de la couleur choisie, séparé d'elle par un liseré du fond.
  swatchRing: {
    padding: 2,
    borderWidth: 2,
    borderRadius: radius.pill,
  },
  swatch: {
    width: size.swatch,
    height: size.swatch,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    gap: space[3],
    paddingTop: 14,
    paddingHorizontal: 14,
    paddingBottom: space[4],
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewChip: {
    alignSelf: 'flex-start',
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  previewRow: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  previewText: {
    flex: 1,
    gap: 3,
  },
  previewTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  footer: {
    gap: 6,
    paddingTop: 18,
    paddingHorizontal: space[5],
  },
  centered: {
    textAlign: 'center',
  },
  delete: {
    minHeight: size.touchMin,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontFamily: fonts.sansBold,
  },
});
