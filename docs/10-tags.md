# Étape 10 — Gérer les tags

## En une phrase

On peut maintenant **créer, renommer, recolorer et supprimer ses tags** depuis l'app : depuis le formulaire d'abonnement (« + Nouveau tag ») ou par un appui long sur un tag de l'accueil. Une suppression demande confirmation et laisse les abonnements « sans tag ».

C'est la fonctionnalité F5 du cahier des charges. L'étape reprend aussi deux changements de la maquette du 16 novembre (section 6).

---

## 1. Les notions à connaître

Déjà vus : composant et props (doc 01), état (doc 01), `async` / `await` et `try` / `catch` (docs 03 et 05), requête Supabase (doc 05), contrainte `unique` (doc 02), rendu conditionnel (doc 06), `localeCompare` (docs 04 et 09), `role` et `aria-…` (doc 01).

**Feuille (bottom sheet)**
Un panneau qui monte depuis le bas de l'écran, par-dessus l'écran en cours, qu'on voit encore derrière un voile sombre. C'est un tiroir qu'on ouvre puis qu'on referme : on ne change pas d'écran.

**`Modal` de React Native**
Le composant qui pose quelque chose **par-dessus tout le reste** de l'app. Il sert ici à afficher la feuille du tag.

**Fonction de rappel (callback)**
Une fonction qu'on donne à un composant pour qu'il l'appelle plus tard, au bon moment. C'est comme laisser son numéro à quelqu'un : « appelle-moi quand c'est prêt ». La feuille du tag reçoit `onSaved` et l'appelle une fois le tag enregistré.

**Appui long**
Garder le doigt posé environ une demi-seconde (500 ms par défaut) au lieu de toucher brièvement.

**Action d'accessibilité**
Une commande que VoiceOver (iPhone) ou TalkBack (Android) proposent dans leur menu, pour remplacer un geste qu'un lecteur d'écran ne peut pas faire, comme l'appui long.

**Fenêtre de confirmation**
Une petite carte au milieu de l'écran qui demande « Tu es sûre ? » avant une action qu'on ne peut pas défaire.

---

## 2. Ce que l'on voit à l'écran

**La feuille du tag** (titre « Nouveau tag » ou « Modifier le tag ») contient, de haut en bas :

1. une poignée, le titre et une croix « Fermer » ;
2. le champ **« Nom du tag »** (exemple grisé « ex. Streaming ») avec un compteur « 9 / 30 » dessous ;
3. **« Couleur »** : 8 ronds ; celui choisi porte une coche et un anneau foncé ;
4. **l'aperçu**, un encadré en pointillés « Aperçu · Ton tag dans l'app » : la puce du tag, puis une ligne d'abonnement qui le porte ;
5. le bouton **« Créer le tag »** ou **« Enregistrer »** ; en modification, **« Supprimer le tag »** en rouge.

Toucher le voile sombre ou la croix ferme la feuille sans rien enregistrer.

**Deux façons de l'ouvrir :**

| Où | Geste | Ce qui s'ouvre |
| --- | --- | --- |
| Formulaire d'abonnement | Toucher la puce en pointillés « + Nouveau tag », après les tags | « Nouveau tag », avec la première couleur pas encore prise |
| Accueil | Appui long sur un tag de la rangée | « Modifier le tag », prérempli |

**La fenêtre de suppression** : « Supprimer « Streaming » ? », une phrase qui dit combien d'abonnements sont concernés, puis « Annuler » et « Supprimer » (rouge).

---

## 3. Ce qui a été fait

### 3.1 Les règles : `orbit/src/lib/validation.ts` et `orbit/src/constants/theme.ts`

**Le nom du tag.** La fonction existait (doc 04). Elle refuse maintenant aussi un nom déjà pris.

```ts
export function validateTagName(
  name: string,
  tags: { id: string; name: string }[] = [],
  editedId?: string,
): string | undefined {
  const text = name.trim();
  if (!text) return 'Donne un nom au tag.';
  if (text.length > 30) return '30 caractères maximum.';
  const twin = tags.find(
    (tag) => tag.id !== editedId && tag.name.trim().localeCompare(text, 'fr', { sensitivity: 'base' }) === 0,
  );
  if (twin) return `Tu as déjà un tag « ${twin.name} ».`;
}
```

- `tags = []` : la liste des tags existants. Le `= []` donne une **valeur par défaut** : si on n'en passe pas, c'est une liste vide.
- `editedId?` : le `?` rend ce paramètre facultatif. C'est l'identifiant du tag qu'on modifie.
- `tags.find(…)` : cherche un tag « jumeau ».
- `tag.id !== editedId` : `!==` veut dire « différent de ». On ignore le tag qu'on est en train de modifier, sinon renommer « Streaming » en « Streaming » serait refusé.
- `localeCompare(…, { sensitivity: 'base' }) === 0` : les deux noms sont égaux en ignorant majuscules et accents (doc 09).
- Si on trouve un jumeau, on renvoie le message de la maquette.

**Pourquoi vérifier dans l'app alors que la base le fait déjà ?** La base refuse deux noms **strictement** identiques (contrainte `unique (user_id, name)`, doc 02). Elle accepterait pourtant « streaming » à côté de « Streaming ». L'app refuse aussi ce cas, comme la maquette, et prévient pendant la frappe sans attendre la réponse du serveur. Si la base refuse quand même (code `23505`, doc 05), le message « Un tag porte déjà ce nom. » s'affiche.

**La couleur proposée.** Dans `theme.ts` :

```ts
export const firstFreeTagColor = (used: string[]): TagColorId =>
  (Object.keys(tagColors) as TagColorId[]).find((id) => !used.includes(id)) ?? 'indigo';
```

- `Object.keys(tagColors)` : la liste des 8 identifiants, dans l'ordre de la palette (`indigo`, `lavender`, …).
- `.find((id) => !used.includes(id))` : le premier identifiant qui **n'est pas** (`!`) dans la liste des couleurs déjà prises.
- `?? 'indigo'` : si les 8 sont prises, on revient à indigo.

**Exemple.** Tags existants : Streaming (`coral`) et Musique (`ocean`). La première couleur libre est `indigo`. Si on crée « Jeux » en indigo, le tag suivant se verra proposer `lavender`.

### 3.2 La fenêtre de confirmation : `orbit/src/components/confirm-dialog.tsx` (nouveau)

Un composant réutilisable : il resservira pour « Vider la liste » (étape 14). Il reçoit un titre, un message, le libellé du bouton rouge, et deux fonctions de rappel : `onConfirm` et `onCancel`.

```tsx
<View style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: colors.scrim }]}>
  <View role="alert" aria-label={title} style={[styles.card, { backgroundColor: colors.surfaceRaised }]}>
```

- `StyleSheet.absoluteFill` : un raccourci de React Native qui fait couvrir **tout** l'espace du parent. C'est le voile sombre (`scrim`).
- La carte est centrée dans ce voile (`justifyContent: 'center'`).
- `role="alert"` : VoiceOver et TalkBack l'annoncent dès qu'elle apparaît.
- Le bouton « Supprimer » prend `busy` : pendant la suppression, il est grisé et ne réagit plus, ce qui évite un double appui.

### 3.3 La feuille du tag : `orbit/src/components/tag-sheet.tsx` (nouveau)

**Pourquoi une feuille posée par-dessus, et pas un écran à part ?** Quand on crée un tag depuis le formulaire, le formulaire doit le **sélectionner** ensuite. Il faut donc renvoyer le tag créé à l'écran d'avant. La documentation d'Expo Router ne décrit aucun moyen de renvoyer une valeur à l'écran précédent. Une feuille posée par-dessus le formulaire, elle, appartient au formulaire : elle lui rend le tag avec une simple fonction de rappel.

**Ce qu'elle reçoit (props) :**

```tsx
type TagSheetProps = {
  tag: Tag | null;           // null : création ; sinon le tag à modifier
  tags: Tag[];               // tous les tags, pour repérer un doublon
  initialColor?: TagColorId; // couleur cochée à l'ouverture d'une création
  usage: number;             // nombre d'abonnements qui portent ce tag
  onClose: () => void;
  onSaved: (tag: Tag) => void;
  onDeleted?: () => void;
  sampleName?: string;       // nom et prix du formulaire, pour l'aperçu
  samplePrice?: string;
};
```

- `Tag | null` : le `|` veut dire « ou ». Soit un tag, soit rien.
- `() => void` : « une fonction qui ne renvoie rien ». `(tag: Tag) => void` : une fonction qui reçoit un tag.

**Le `Modal` :**

```tsx
<Modal visible transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
  <KeyboardAvoidingView behavior="padding" style={styles.root}>
    <Pressable aria-label="Fermer" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
    <View role="dialog" aria-label={title} style={[styles.sheet, …]}>
```

- `visible` : la feuille est affichée. C'est l'écran parent qui décide de la montrer ou non (rendu conditionnel, section 3.4).
- `transparent` : on voit l'écran derrière, assombri par le voile.
- `animationType="slide"` : elle glisse depuis le bas. Le léger rebond de la maquette viendra à l'étape 17.
- `onRequestClose={onClose}` : le bouton retour d'Android ferme la feuille. La documentation le rend obligatoire sur Android.
- `statusBarTranslucent` et `navigationBarTranslucent` : sur Android, le voile passe aussi sous les barres du système, comme sur iPhone.
- `KeyboardAvoidingView behavior="padding"` : la feuille remonte au-dessus du clavier (doc 08b, section 5.4).
- Le `Pressable` qui couvre tout l'écran est le voile : le toucher ferme la feuille.

**Le contenu défile si besoin.** La feuille fait au plus 94 % de la hauteur de l'écran (`maxHeight: '94%'`). Sur un petit téléphone, clavier ouvert, la partie centrale (nom, couleurs, aperçu) devient un `ScrollView`. Le titre et les boutons restent visibles.

**Quand afficher l'erreur du nom :**

```tsx
const showNameError = nameError && (tried || nameError !== 'Donne un nom au tag.') ? nameError : undefined;
```

- « Donne un nom au tag. » n'apparaît qu'après un appui sur « Créer le tag » (`tried`). Sinon, la feuille s'ouvrirait déjà en erreur.
- Un doublon ou un nom trop long s'affichent **pendant la frappe**, comme dans la maquette.

**Les 8 couleurs :**

```tsx
<View role="radiogroup" aria-label="Couleur" style={styles.swatches}>
  {COLOR_IDS.map((id) => {
    const selected = id === color;
    return (
      <Pressable key={id} role="radio" aria-checked={selected} aria-label={tagColors[id].label} onPress={() => setColor(id)} …>
        <View style={[styles.swatchRing, { borderColor: selected ? colors.ink : 'transparent' }]}>
          <View style={[styles.swatch, { backgroundColor: tagColors[id].color }]}>
```

- Chaque rond est un « bouton radio » : on n'en choisit qu'un. VoiceOver lit « Corail, bouton radio, sélectionné ».
- L'anneau est **toujours là** mais transparent quand le rond n'est pas choisi. Ainsi, choisir une couleur ne décale rien à l'écran.
- La zone touchable fait 48 points de haut, au-dessus du minimum de 44.

**L'enregistrement :**

```tsx
async function handleSave() {
  setTried(true);
  if (nameError) return;
  setBusy(true);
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
```

- `if (nameError) return;` : rien n'est envoyé tant qu'une erreur reste affichée.
- `updateTag` et `createTag` existaient depuis l'étape 05 et parlent à Supabase.
- `{ ...tag, name: trimmed, color }` : les `...` **recopient** toutes les infos du tag, puis on remplace le nom et la couleur.
- `onSaved(await createTag(…))` : on attend le tag créé par la base, avec son identifiant, puis on le rend à l'écran parent.
- En cas d'échec (réseau, doublon), le message s'affiche en rouge au-dessus du bouton, et la feuille reste ouverte.

**La suppression.** « Supprimer le tag » ouvre la fenêtre de confirmation. Le message dépend du nombre d'abonnements :

| Nombre | Message |
| --- | --- |
| 0 | « Aucun abonnement n'utilise ce tag. » |
| 1 | « 1 abonnement passera sans tag. Il reste dans Orbit. » |
| 3 | « 3 abonnements passeront sans tag. Ils restent dans Orbit. » |

La maquette écrivait « Ils restent » même pour un seul abonnement. L'app accorde la phrase. Ce changement est listé dans le document pour l'IA de design (section 7).

**Ce que fait la base, ce que fait l'app.** L'app envoie seulement « supprime ce tag » (`deleteTag`). C'est **la base** qui passe les abonnements concernés « sans tag », grâce à la règle `on delete set null` de la colonne `tag_id` (doc 02). L'app recharge ensuite la liste.

### 3.4 Accueil et formulaire

**La puce (`orbit/src/components/chip.tsx`)** reçoit trois nouveautés :

```tsx
onLongPress={onLongPress}
accessibilityActions={onLongPress && longPressLabel ? [{ name: 'edit', label: longPressLabel }] : undefined}
onAccessibilityAction={(event) => {
  if (event.nativeEvent.actionName === 'edit') onLongPress?.();
}}
```

- `onLongPress` : la fonction appelée après un appui long (500 ms).
- `accessibilityActions` : déclare une action nommée `edit`, présentée « Modifier le tag » aux lecteurs d'écran.
- `onAccessibilityAction` : quand l'utilisatrice choisit cette action, on fait la même chose que l'appui long. `onLongPress?.()` : le `?.` (doc 01) n'appelle la fonction que si elle existe.
- `dashed` et `icon` : la bordure en pointillés et le « + » de la puce « Nouveau tag ». Cette puce est un bouton, pas un choix : `role="button"` au lieu de `radio`.

**L'accueil (`index.tsx`)** garde le tag ouvert dans un état :

```tsx
const [editedTag, setEditedTag] = useState<Tag | null>(null);
…
{editedTag ? (
  <TagSheet
    tag={editedTag}
    tags={tags}
    usage={subscriptions.filter((sub) => sub.tag_id === editedTag.id).length}
    onClose={() => setEditedTag(null)}
    onSaved={() => { setEditedTag(null); refresh(); }}
    onDeleted={() => { setEditedTag(null); refresh(); }}
  />
) : null}
```

- `editedTag` vaut `null` tant qu'aucune feuille n'est ouverte. L'appui long y range le tag touché, et la feuille apparaît.
- `usage` : on compte les abonnements qui portent ce tag (`filter`, doc 04), pour la phrase de confirmation.
- Après un enregistrement ou une suppression, on remet `editedTag` à `null` (la feuille disparaît) et on recharge (`refresh`, doc 05).
- Si le tag supprimé était celui du filtre, la rangée revient d'elle-même à « Tous » (doc 09, section 3.3).

**Le formulaire (`subscription-form.tsx`)** fait pareil avec `creatingTag` (vrai ou faux) :

```tsx
onSaved={(tag) => {
  setCreatingTag(false);
  setTagId(tag.id);
  refresh();
}}
```

- `setTagId(tag.id)` : **le tag créé est sélectionné** pour l'abonnement en cours.
- `sampleName={name}` et `samplePrice={priceText}` : l'aperçu montre l'abonnement qu'on est en train de saisir.

---

## 4. Règles métier appliquées

| Règle | Exemple |
| --- | --- |
| Nom obligatoire, 30 caractères au plus | Vide : « Donne un nom au tag. » ; 31 caractères : « 30 caractères maximum. » |
| Nom unique, sans tenir compte des majuscules ni des accents | « streaming » quand « Streaming » existe : « Tu as déjà un tag « Streaming ». » |
| Un tag garde son propre nom en modification | Changer seulement la couleur de « Streaming » : accepté |
| Couleur proposée : la première libre | Tags en `coral` et `ocean` → `indigo` proposé |
| Suppression : les abonnements restent, sans tag | Streaming porte 3 abonnements : ils restent, leur initiale passe en gris |

---

## 5. Les tests

5 tests de plus (73 en tout) :

- `orbit/__tests__/validation-test.ts` : doublon refusé en ignorant majuscules et accents (« streaming », « TELECOM ») ; un tag modifié garde son nom ;
- `orbit/__tests__/tag-color-test.ts` (nouveau) : indigo sans tag, couleurs prises sautées dans l'ordre, retour à indigo quand les 8 sont prises.

---

## 6. Maquette et thème du 16 novembre

La maquette a été mise à jour. Comparée à l'ancienne, elle change deux choses, toutes deux reprises dans l'app.

**1. L'aperçu de la feuille du tag.** C'est maintenant un encadré à bordure pointillée (`borderStyle: 'dashed'`), sur le fond `bubble`, titré « Aperçu » avec « Ton tag dans l'app » à droite. Il montre :

- la puce du tag, comme sur l'accueil ;
- une ligne d'abonnement : l'initiale sur la couleur du tag (on réutilise `SubscriptionIcon`, doc 06), le nom, la pastille et le nom du tag, le montant.

Le nom et le montant viennent du formulaire s'ils sont remplis. Sinon : « Ton abonnement » et « 9,99 € ».

**2. Le mode sombre.** Deux valeurs de `theme.ts` changent :

- `surfaceRaised` passe de `#1a1b21` à `#1d1e27`, un cran plus clair, pour mieux détacher les lignes du fond ;
- un nouveau jeton **`cardBorder`** : un contour d'un point autour des lignes d'abonnement et des cartes. Il vaut `#2c2e38` en sombre et `transparent` (invisible) en clair.

Il est appliqué à `subscription-row.tsx`, aux lignes squelettes (`home-skeleton.tsx`) et à la carte du profil (`borderWidth: 1` et `borderColor: colors.cardBorder`). Comme le contour existe aussi en clair, juste invisible, les tailles restent identiques dans les deux thèmes.

**Le `theme.ts` reçu n'a pas été copié tel quel.** Il était plus ancien que celui de l'app : il lui manquait les tailles des étapes 09 et 10, il avait perdu des durées d'animation (et mettait 1,2 s par tour de lancement au lieu de 4 s), et il renvoyait à un fichier `ThemeProvider.tsx` qui n'existe pas. Seuls `cardBorder` et le nouveau `surfaceRaised` ont été repris.

**Un texte rattrapé au passage.** La carte du total disait encore « cette semaine », le texte de la maquette V1. Elle dit maintenant « Rien de prélevé dans les 7 jours » ou « 3 prélèvements dans les 7 jours », comme la maquette complète. C'est plus juste : le calcul porte sur les 7 prochains jours, pas sur la semaine du calendrier.

**Tailles ajoutées dans `size`** : `dialogAction: 48` (boutons de la fenêtre de confirmation) et `swatch: 32` (ronds de couleur).

**Plus d'air autour de la recherche**, à ta demande. Dans `index.tsx`, le champ est posé dans une `View` avec `marginVertical: space[2]` : 8 points de marge en haut et en bas (`marginVertical` = les deux à la fois). Ils s'ajoutent aux 12 points d'écart entre les éléments de l'en-tête, soit 20 points entre la carte du total et la recherche, puis entre la recherche et les tags.

---

## 7. Le document pour l'IA de design

`refs/Orbit — Changements à reporter dans la maquette.md` liste ce qui est dans l'app mais pas encore dans la maquette, pour que l'IA qui la produit l'intègre :

- le texte et le titre de l'état « tag sans abonnement » (doc 09) ;
- l'espace au-dessus des boutons des états « aucun résultat », et autour de la recherche ;
- l'accord singulier/pluriel de la fenêtre de suppression ;
- la hauteur maximale de la feuille du tag ;
- le nom accessible des puces de tag ;
- les éléments de `theme.ts` à garder lors de ses prochains envois.

Il suffit de lui envoyer ce fichier avec la maquette.

---

## 8. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (73 tests). Puis `npx expo start --port 8082` et la touche **i**.

### Résultats (16 novembre 2026, simulateur iPhone 17)

| Test | Résultat |
| --- | --- |
| Créer un tag depuis le formulaire : il est sélectionné | Conforme (testé par toi) |
| Doublon et nom vide : messages sous le champ | Conforme (testé par toi) |
| Appui long sur un tag de l'accueil : renommer, recolorer | Conforme (testé par toi) |
| Supprimer un tag : confirmation, abonnements gardés sans tag | Conforme (testé par toi) |
| Contour des lignes en sombre, « dans les 7 jours » | Conforme (capture) |
| Nouvel aperçu de la feuille du tag | À vérifier |

---

## 9. Ce qui reste à surveiller

- **Le nouvel aperçu et le contour sombre** : à regarder sur chaque écran en sombre. Les deux cases correspondantes de la roadmap ne sont pas cochées.
- **Animations** : la feuille monte sans rebond, l'anneau de couleur apparaît sans grossir, la puce supprimée ne rétrécit pas. Prévues à l'étape 17.
- **Messages d'erreur** : une erreur réseau s'affiche dans la feuille. Le toast « Ça n'a pas marché, réessaie. » arrivera à l'étape 12.
- **Android** : feuille et appui long non testés sur l'émulateur.
- **Lecteurs d'écran** : l'action « Modifier le tag » est déclarée, l'écoute réelle avec VoiceOver se fera à l'étape 18.

---

## Pour aller plus loin

- `Modal` (`transparent`, `animationType`, `onRequestClose`) : https://reactnative.dev/docs/modal
- `Pressable` (`onLongPress`, `delayLongPress`) : https://reactnative.dev/docs/pressable
- Actions d'accessibilité : https://reactnative.dev/docs/accessibility
- Fenêtres modales avec Expo Router : https://docs.expo.dev/router/advanced/modals/
- Paramètres d'URL dans Expo Router : https://docs.expo.dev/router/reference/url-parameters/
