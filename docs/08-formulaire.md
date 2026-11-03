# Étape 08 — Formulaire d'ajout (F2)

## En une phrase

Le bouton « + » et le bouton « Ajouter un abonnement » de l'accueil ouvrent maintenant un formulaire, qui monte depuis le bas de l'écran comme dans la maquette. On y saisit le nom, le site, le prix, la fréquence, la date du premier prélèvement et un tag, puis « Ajouter l'abonnement » l'enregistre dans Supabase et ramène à l'accueil, où il apparaît à sa place.

C'est la fonctionnalité **F2 — Créer un abonnement** du cahier des charges.

---

## 1. Les notions à connaître

Déjà vus : état et `useState` (doc 01), `async`/`await` et `try`/`catch` (docs 03 et 05), JSX, styles, flexbox, `router` (doc 06).

**Modal (fenêtre modale)**
Un écran qui s'ouvre **par-dessus** le précédent, pour une tâche courte, et qu'on ferme pour revenir où on était. Sur iPhone, il monte depuis le bas et on peut le fermer en le faisant glisser vers le bas.

**Formulaire contrôlé**
Chaque champ affiche la valeur rangée dans un état, et chaque frappe met cet état à jour (doc 01, `TextField`). L'écran connaît donc à tout moment ce qui est saisi, et peut le vérifier.

**Valeur dérivée**
Une valeur qu'on **calcule** à partir de l'état, au lieu de la ranger dans un état à part. Par exemple, l'erreur du prix se calcule à partir du texte du prix. Elle est recalculée automatiquement à chaque affichage, donc toujours à jour.

**Clavier qui cache le formulaire**
Sur un téléphone, le clavier occupe la moitié basse de l'écran et peut cacher le champ en cours de saisie. `KeyboardAvoidingView` est un composant de React Native qui remonte le contenu quand le clavier s'ouvre.

**`Platform.OS`**
Une valeur de React Native qui vaut `'ios'` ou `'android'` selon le téléphone. On s'en sert quand les deux systèmes doivent se comporter différemment.

---

## 2. Ce qui a été fait

### 2.1 Ouvrir le formulaire en modal

**Le fichier de l'écran :** `orbit/src/app/(app)/subscription-form.tsx`. Comme tout fichier de `src/app/`, c'est une route : `/subscription-form` (doc 06, section 2.1). Il est dans `(app)`, donc réservé aux personnes connectées (doc 03).

**La présentation en modal**, dans `orbit/src/app/(app)/_layout.tsx` :

```tsx
<Stack.Screen name="subscription-form" options={{ presentation: 'modal' }} />
```

`presentation: 'modal'` demande à la pile de navigation d'ouvrir cet écran par-dessus, depuis le bas, au lieu de le faire glisser depuis la droite. C'est la méthode de la doc d'Expo Router.

**Les boutons de l'accueil**, dans `index.tsx`, sont branchés :

```tsx
const openForm = () => router.push('/subscription-form');
…
<Button label="Ajouter un abonnement" icon={…} onPress={openForm} />
<Pressable aria-label="Ajouter un abonnement" onPress={openForm} …>
```

On crée une seule fonction `openForm` et on la donne aux deux boutons.

**La fermeture :** la croix en haut à droite appelle `router.back()`. On peut aussi faire glisser le formulaire vers le bas (iPhone) ou appuyer sur le bouton retour du téléphone (Android).

### 2.2 Les champs du formulaire

| Champ | Composant | Règle (cahier des charges) |
| --- | --- | --- |
| Nom du service | `TextField` | Obligatoire, 50 caractères maximum (`maxLength={50}` empêche d'en taper plus) |
| Suggestions « Populaires » | `Chip` | Un appui remplit le nom, le site et le prix (Netflix, Disney+, Navigo, iCloud+). Repris de la maquette |
| Site du service (optionnel) | `TextField` avec aperçu de l'icône à gauche | Domaine valide ; `https://` et `www.` retirés automatiquement |
| Prix | `TextField` avec « € » à droite, clavier numérique | Supérieur à 0, 2 décimales, virgule ou point |
| Fréquence | `SegmentedControl` Mensuel / Annuel | Mensuel par défaut |
| Date du premier prélèvement | Bouton + calendrier | Aujourd'hui par défaut |
| Tag (optionnel) | `Chip` « Aucun » + un par tag | Un seul tag, ou aucun |

Chaque champ a son état :

```tsx
const [name, setName] = useState('');
const [website, setWebsite] = useState('');
const [priceText, setPriceText] = useState('');
const [cycle, setCycle] = useState<BillingCycle>('monthly');
const [startDate, setStartDate] = useState(new Date());
const [tagId, setTagId] = useState<string | null>(null);
```

- Le prix est gardé **en texte** (`priceText`) tant qu'on le tape : « 9, » n'est pas encore un nombre, mais c'est une étape normale de la frappe. Il n'est converti en nombre qu'à l'enregistrement.
- `useState<BillingCycle>('monthly')` : les chevrons précisent le type de l'état, ici `'monthly'` ou `'yearly'` (doc 02). TypeScript refusera toute autre valeur.
- `new Date()` : la date du jour, valeur par défaut demandée par le cahier des charges.
- `tagId` vaut `null` quand « Aucun » est choisi.

### 2.3 Les erreurs : quand les afficher

Le cahier des charges demande : « Un message d'erreur s'affiche sous chaque champ invalide et le bouton « Ajouter » reste sans effet tant qu'un champ obligatoire est invalide. » La maquette précise **quand** afficher les erreurs. On ne montre pas « Donne un nom au service » à quelqu'un qui vient d'ouvrir le formulaire : ce serait agressif.

| Champ | L'erreur s'affiche… |
| --- | --- |
| Nom | après un appui sur « Ajouter l'abonnement » |
| Prix, Site | quand on quitte le champ (on dit qu'il perd le focus), ou après un appui sur « Ajouter l'abonnement » |

Deux états retiennent ces moments :

```tsx
const [tried, setTried] = useState(false);
const [touched, setTouched] = useState({ price: false, website: false });
```

- `tried` (« essayé ») passe à vrai au premier appui sur « Ajouter l'abonnement ».
- `touched` (« touché ») retient, pour le prix et le site, si on a déjà quitté le champ.

Les erreurs, elles, sont des **valeurs dérivées** (section 1), recalculées à chaque affichage avec les fonctions de la doc 04 :

```tsx
const nameError = validateSubscriptionName(name);
const priceError = validatePrice(priceText);
const websiteError = validateWebsite(website);
```

Et on ne les **affiche** que si le moment est venu :

```tsx
error={tried ? nameError : undefined}
error={tried || touched.website ? websiteError : undefined}
```

Se lit : affiche l'erreur du nom seulement si on a déjà essayé d'enregistrer ; celle du site seulement si on a essayé ou quitté le champ.

Quitter le champ du site met `touched.website` à vrai :

```tsx
onBlur={() => setTouched((t) => ({ ...t, website: true }))}
```

- `onBlur` : appelé quand le champ perd le focus (doc 01).
- `setTouched((t) => …)` : au lieu de donner directement la nouvelle valeur, on donne une **fonction** qui reçoit l'ancienne valeur (`t`) et renvoie la nouvelle. C'est la façon sûre de modifier un état à partir de sa valeur précédente.
- `{ ...t, website: true }` : un nouvel objet qui reprend tout le contenu de `t` (opérateur `...`, doc 01) et remplace seulement `website` par vrai. On ne modifie jamais un état directement (doc 06, section 2.7) : on en crée une copie modifiée.

Les messages viennent de la maquette :

| Champ | Message |
| --- | --- |
| Nom vide | Donne un nom au service, par ex. Spotify. |
| Prix vide ou invalide | Indique un montant, par ex. 9,99. |
| Site invalide | Ajoute le domaine complet, par ex. deezer.com. |

### 2.4 Enregistrer

```tsx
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
```

Étape par étape :

1. `setTried(true)` : à partir de maintenant, toutes les erreurs s'affichent.
2. S'il reste une erreur, `return` arrête tout : **le bouton est sans effet**, comme le demande le cahier des charges. On voit seulement les messages sous les champs.
3. Sinon, on bloque le bouton (`submitting`), ce qui évite d'enregistrer deux fois en appuyant deux fois.
4. `createSubscription` (doc 05) envoie l'abonnement à Supabase. Les valeurs sont préparées :
   - `name.trim()` : sans espaces autour ;
   - `price` : le nombre obtenu par `parsePrice` (« 9,99 » → 9.99, doc 04) ;
   - `format(startDate, 'yyyy-MM-dd')` : la date au format attendu par la colonne `date` de la base, par exemple « 2026-10-29 » ;
   - `domain` : le site nettoyé (`deezer.com`), ou `null` s'il est vide.
5. Si tout va bien, `router.back()` ferme le formulaire.
6. En cas d'échec (pas de réseau…), `catch` affiche le message en rouge sous le formulaire, et le bouton redevient utilisable.

**Comment le nouvel abonnement apparaît sur l'accueil ?** Quand le formulaire se ferme, l'accueil redevient l'écran au premier plan. Le hook `useSubscriptions` recharge alors les données, grâce à `useFocusEffect` (doc 05). Aucun code supplémentaire n'est nécessaire.

### 2.5 La date : un comportement par système

Le sélecteur de date n'a pas la même forme sur iPhone et sur Android :

```tsx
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
```

- **Android :** le calendrier s'ouvre dans une fenêtre par-dessus l'app. `DateTimePickerAndroid.open` est la méthode recommandée par la bibliothèque pour Android.
- **iPhone :** un calendrier s'affiche directement **sous** le bouton, et un second appui le cache. `(shown) => !shown` inverse la valeur précédente : vrai devient faux, faux devient vrai (même principe que `setTouched` plus haut).

```tsx
{showIosCalendar ? (
  <DateTimePicker value={startDate} mode="date" display="inline" onValueChange={(_event, date) => setStartDate(date)} … />
) : null}
```

- `display="inline"` : un grand calendrier affiché dans la page.
- `onValueChange` : appelé quand on choisit une date. **Attention :** la version installée (9) a remplacé l'ancien `onChange` par `onValueChange`. Beaucoup d'exemples sur Internet utilisent encore `onChange`, qui est déprécié.

Le bouton affiche la date en toutes lettres : `format(startDate, 'EEEE d MMMM yyyy', { locale: fr })` → « Jeudi 29 octobre 2026 ».

Le calendrier iPhone s'affiche dans la langue du téléphone. Le simulateur est en anglais, donc il apparaît en anglais ; sur un téléphone en français, il sera en français.

### 2.6 L'aperçu de l'icône

À gauche du champ « Site du service », une petite icône montre ce qui s'affichera sur l'accueil. Dès qu'un domaine valide est tapé, le favicon apparaît ; sinon, c'est l'initiale du nom, sur la couleur du tag choisi.

```tsx
leading={<SubscriptionIcon key={domain ?? ''} name={name || '?'} website={domain} tagColor={tagColor} small />}
```

- `leading` : nouvelle prop de `TextField` (section 2.8) pour poser un élément à gauche dans le champ.
- `small` : nouvelle prop de `SubscriptionIcon`, version de 32 points.
- `name || '?'` : `||` veut dire « ou » : si le nom est vide, on affiche « ? ».
- `key={domain ?? ''}` : **une astuce.** `SubscriptionIcon` retient dans son état « l'image a échoué » (doc 06). Si on tape un mauvais domaine, puis un bon, l'état « échoué » resterait. Changer la `key` d'un composant force React à le **recréer** à neuf, avec un état remis à zéro. Comme la `key` est le domaine, chaque nouveau domaine repart d'un état propre.

Le texte d'aide sous le champ vient de la maquette : « Icône récupérée depuis netflix.com. Sans lien, on garde l'initiale. »

### 2.7 « Ton total passera à… »

Sous les champs, dès qu'un prix valide est saisi :

```tsx
const totalAfter = monthlyTotal(subscriptions) + (price ? (cycle === 'monthly' ? price : price / 12) : 0);
```

Le total actuel (doc 04), plus le coût mensuel du nouvel abonnement : son prix s'il est mensuel, son prix ÷ 12 s'il est annuel. Exemple : total actuel 73,50 € + Deezer 11,99 €/mois → « Ton total passera à 85,49 € par mois ».

Les abonnements et les tags viennent du même hook que l'accueil : `const { subscriptions, tags } = useSubscriptions();` (doc 05).

### 2.8 Les nouveaux composants

**`Chip` (`orbit/src/components/chip.tsx`)** : une pastille arrondie, avec un point de couleur facultatif. Sélectionnée, elle passe en fond `ink` (presque noir) et texte clair, comme dans la maquette. Utilisée pour les suggestions et les tags.

**`SegmentedControl` (`orbit/src/components/segmented-control.tsx`)** : le choix Mensuel / Annuel. Il reçoit une liste d'options, la valeur choisie et une fonction à appeler au changement :

```tsx
<SegmentedControl options={CYCLES} value={cycle} onChange={setCycle} label="Fréquence" />
```

Il est écrit de façon **générique** (`<T extends string>`, doc 04) : il fonctionne avec n'importe quelle liste de textes, et TypeScript vérifie que `onChange` reçoit bien une des valeurs prévues. Il pourra resservir.

`role="radiogroup"` et `role="radio"` + `aria-checked` : les lecteurs d'écran annoncent « Mensuel, bouton radio, sélectionné ».

**`TextField`** gagne trois props facultatives :

| Prop | Rôle |
| --- | --- |
| `leading` | Un élément posé à gauche dans le champ (aperçu de l'icône) |
| `trailing` | Un élément posé à droite (le symbole €) |
| `help` | Un texte d'aide gris sous le champ, remplacé par l'erreur s'il y en a une |

Les éléments sont posés par-dessus le champ avec `position: 'absolute'` (doc 06, section 3.1), et le texte saisi est décalé (`paddingLeft`, `paddingRight`) pour ne pas passer dessous.

### 2.9 Le clavier

```tsx
<KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
```

Sur iPhone, quand le clavier s'ouvre, `KeyboardAvoidingView` ajoute un espace en bas égal à sa hauteur : le bouton « Ajouter l'abonnement » remonte au-dessus du clavier. Sur Android, le système redimensionne déjà la fenêtre, d'où `undefined` (« rien de spécial »).

---

## 3. Choix et écarts avec la maquette

| Maquette | Orbit | Pourquoi |
| --- | --- | --- |
| « Prochain prélèvement », raccourcis « Demain / Dans 1 semaine / Dans 1 mois » | « Date du premier prélèvement », calendrier | Le cahier des charges demande la date du **premier** prélèvement, souvent dans le passé. Les raccourcis vers le futur n'ont pas de sens pour elle |
| « Catégorie » (catégories fixes) | « Tag (optionnel) » : « Aucun » + tes tags | Le cahier des charges remplace les catégories par des tags créés librement |
| Bouton « Ajouter l'abonnement » | Identique | Le cahier des charges dit « Ajouter » : le libellé de la maquette le contient |

Créer un nouveau tag depuis le formulaire arrive à l'étape 10.

---

## 4. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint` et `npm test` (48 tests) doivent passer.

Dans l'app :

| Action | Résultat attendu |
| --- | --- |
| Accueil > bouton « + » (ou « Ajouter un abonnement » si la liste est vide) | Le formulaire « Nouvel abonnement » monte depuis le bas |
| « Ajouter l'abonnement » sans rien remplir | Rien n'est enregistré ; « Donne un nom au service… » et « Indique un montant… » apparaissent |
| Taper « netflix » dans le site, puis passer au champ suivant | « Ajoute le domaine complet, par ex. deezer.com. » |
| Taper « https://www.deezer.com » | Le favicon de Deezer apparaît dans l'aperçu ; aide « Icône récupérée depuis deezer.com » |
| Prix « 9,999 », puis passer au champ suivant | « Indique un montant, par ex. 9,99. » |
| Prix « 11,99 » | « Ton total passera à … € par mois » |
| Appuyer sur la date | iPhone : un calendrier sous le bouton ; Android : une fenêtre de calendrier |
| Pastille « Netflix » des Populaires | Nom, site et prix remplis |
| Formulaire valide > « Ajouter l'abonnement » | Le formulaire se ferme ; l'abonnement apparaît dans la liste à sa place, et le total change |
| Croix en haut à droite, ou glisser vers le bas | Fermeture sans enregistrer |

---

### Résultats (29 octobre 2026, simulateur iPhone, testé par toi)

| Test | Résultat |
| --- | --- |
| Ouverture du formulaire | Conforme |
| « Ajouter l'abonnement » à vide | Erreurs affichées, rien d'enregistré |
| Site « netflix » puis « https://www.deezer.com » | Erreur, puis logo Deezer dans l'aperçu |
| « Ton total passera à… » | Bon montant |
| Date | Affichée en toutes lettres |
| Enregistrement de Deezer | Apparaît dans la liste, total mis à jour |
| Fermeture sans enregistrer | Conforme |

---

## 5. Ce qui reste à surveiller

- **Création d'un tag depuis le formulaire** : étape 10.
- **Calendrier iPhone en anglais sur le simulateur** : il suit la langue du téléphone.
- **Testé sur simulateur iPhone uniquement.**

---

## Pour aller plus loin

- Modals avec Expo Router : https://docs.expo.dev/router/advanced/modals/
- Sélecteur de date : https://github.com/react-native-datetimepicker/datetimepicker
- `KeyboardAvoidingView` : https://reactnative.dev/docs/keyboardavoidingview
- `TextInput` : https://reactnative.dev/docs/textinput
- `Platform` : https://reactnative.dev/docs/platform
