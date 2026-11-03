# Étape 01 — Design system

## En une phrase

On a traduit le design system des maquettes en code : les couleurs, les polices, les tailles de texte et les espacements sont réunis dans un seul fichier, et quatre « briques » d'interface réutilisables sont prêtes (texte, bouton, champ de saisie, écran).

Cette étape ne correspond à aucune fonctionnalité F1–F7 précise. Toutes les suivantes s'appuieront dessus.

---

## 1. Les notions à connaître

Les termes déjà définis dans la doc 00 (React Native, Expo, TypeScript, dépendance, route, JSX…) ne sont pas répétés ici.

**Design system**
L'ensemble des règles visuelles d'une app : quelles couleurs, quelles polices, quels espacements, à quoi ressemble un bouton. Si chaque écran choisissait ses propres couleurs, l'app deviendrait vite incohérente. Le design system évite ça.

**Token (jeton)**
Une valeur du design system qui porte un nom. Par exemple, au lieu d'écrire `#C8F25A` partout, on écrit `Colors.lime`. Pour changer le vert un jour, on modifie une seule ligne.

**Composant**
Une brique d'interface réutilisable, écrite une fois et utilisée partout. On a vu dans la doc 00 qu'un composant est une fonction qui renvoie de l'interface. Ici, on en crée quatre : `AppText`, `Button`, `TextField` et `Screen`.

**Props**
Les réglages qu'on passe à un composant, comme des paramètres. Dans `<Button label="Ajouter" />`, `label` est une *prop* qui vaut `"Ajouter"`. C'est la même syntaxe que les attributs HTML.

**Style**
En React Native, l'apparence se décrit avec des objets JavaScript, pas avec du CSS. On écrit `{ backgroundColor: '#C8F25A', borderRadius: 14 }`. Les noms ressemblent au CSS, mais en *camelCase* : un mot collé, chaque mot suivant commence par une majuscule (`backgroundColor` au lieu de `background-color`).

**`StyleSheet.create`**
Une fonction de React Native qui regroupe les styles d'un fichier en bas de celui-ci. C'est une convention d'organisation : le code de l'interface reste en haut, lisible, et les détails visuels sont en bas.

**État (state) et `useState`**
Une donnée qu'un composant retient et qui peut changer, comme « le champ est-il sélectionné ? ». Quand l'état change, React redessine le composant automatiquement. On le crée avec `useState`, un **hook**. Un hook est une fonction de React dont le nom commence par `use` et qui donne un « super-pouvoir » au composant (ici, se souvenir d'une valeur).

**Safe area (zone sûre)**
Sur un téléphone, certaines zones de l'écran sont cachées : l'encoche ou la Dynamic Island en haut, la barre de geste en bas. La *safe area* est la partie de l'écran où l'on peut afficher du contenu sans qu'il soit masqué.

**Splash screen (écran de démarrage)**
L'image affichée pendant que l'app se charge, avant le premier écran.

---

## 2. Ce qui a été fait

### 2.1 Le fichier des tokens : `orbit/src/constants/theme.ts`

C'est la source unique de toutes les valeurs visuelles. **Aucun autre fichier ne doit écrire une couleur en dur.**

Voici un extrait :

```ts
export const Colors = {
  surface: '#F5F3EE',
  ink: '#14152B',
  lime: '#C8F25A',
  // …
} as const;
```

- `export` : rend la valeur utilisable dans les autres fichiers.
- `const Colors = { … }` : on crée un **objet**, une liste de paires `nom: valeur`. `Colors.lime` vaut donc `'#C8F25A'`.
- `as const` : dit à TypeScript que ces valeurs ne changeront jamais. En échange, l'éditeur peut proposer les noms disponibles (`Colors.` puis la liste s'affiche) et signaler une faute de frappe.

Le fichier contient :

| Nom | Contenu |
| --- | --- |
| `Colors` | Les couleurs des maquettes : fonds (`surface`, `surfaceRaised`, `surfaceSunken`), textes (`ink`, `inkMuted`), traits (`line`, `lineStrong`), accent vert (`lime` et ses variantes), carte sombre (`night`, `onNight`), rouge d'erreur (`danger`) |
| `TagColors` | Les 8 couleurs proposées pour les tags, dans un ordre fixe |
| `Fonts` | Les noms des polices chargées |
| `Typography` | Les 10 styles de texte des maquettes (taille, interligne, police) |
| `Spacing` | Les espacements : `Spacing[4]` vaut 16 pixels, `Spacing[2]` vaut 8, etc. |
| `Radius` | Les arrondis des coins : `sm` 10, `md` 14, `lg` 22, `xl` 32, `pill` (bord complètement rond) |
| `Shadows` | Deux ombres : une très légère pour les cartes, une plus marquée pour le bouton flottant « + » |
| `TouchMin` | 44 : la taille minimale d'une zone touchable, pour qu'on puisse appuyer dessus facilement |

Le nom des couleurs suit les maquettes : `ink` (encre) pour le texte, `surface` pour le fond, `on…` pour « texte posé sur… ». Par exemple, `onLime` est la couleur du texte sur un bouton vert.

**Pourquoi les espacements s'écrivent `Spacing[4]` et pas `Spacing.four` ?**
Les maquettes numérotent les espacements : `space-1` = 4 px, `space-4` = 16 px. On garde la même numérotation pour pouvoir passer de la maquette au code sans traduire. Les crochets `[4]` servent à lire une valeur dont le nom est un nombre.

### 2.2 Le chargement des polices : `orbit/src/app/_layout.tsx`

Les maquettes utilisent deux polices Google : **Space Grotesk** pour les titres et les montants, et **Plus Jakarta Sans** pour le reste. Elles ne sont pas sur le téléphone : il faut les livrer avec l'app.

On a installé deux paquets qui contiennent les fichiers de police :

```bash
npx expo install @expo-google-fonts/space-grotesk @expo-google-fonts/plus-jakarta-sans
```

Puis on les charge au démarrage, dans `_layout.tsx` (le fichier qui enveloppe tous les écrans, vu dans la doc 00) :

```tsx
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceGrotesk_600SemiBold,
    // … les autres graisses
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return ( … les écrans … );
}
```

Ligne par ligne :

- `SplashScreen.preventAutoHideAsync();`
  « Garde l'écran de démarrage affiché tant que je ne dis pas de l'enlever. » Sans ça, l'app s'afficherait une fraction de seconde avec la police par défaut, puis changerait brusquement.

- `const [loaded, error] = useFonts({ … });`
  `useFonts` est un hook d'Expo qui charge les polices. Il renvoie deux informations : `loaded` (vrai quand c'est fini) et `error` (rempli si le chargement a échoué).
  La syntaxe `const [a, b] = …` s'appelle la **déstructuration** : la fonction renvoie une liste de deux éléments, et on donne un nom à chacun.

- `useEffect(() => { … }, [loaded, error]);`
  `useEffect` est un hook qui dit « exécute ce code chaque fois que `loaded` ou `error` change ».
  `() => { … }` est une **fonction fléchée** : une façon courte d'écrire une fonction sans lui donner de nom.
  Le tableau `[loaded, error]` à la fin est la liste des valeurs à surveiller.

- `if (loaded || error) { SplashScreen.hideAsync(); }`
  `||` veut dire « ou ». Dès que les polices sont chargées, ou qu'il y a eu une erreur, on enlève l'écran de démarrage. En cas d'erreur, l'app s'ouvre quand même, avec la police du téléphone, plutôt que de rester bloquée.

- `if (!loaded && !error) { return null; }`
  `!` veut dire « non », `&&` veut dire « et ». Donc : « si ce n'est pas chargé et qu'il n'y a pas d'erreur, n'affiche rien ». `return null` signifie « rien à dessiner pour l'instant ».

**Pourquoi un nom de police par graisse ?**
Une police a plusieurs **graisses** : normal, moyen, demi-gras, gras. Chacune est un fichier différent. Avec cette méthode de chargement, chaque fichier devient une police à part, par exemple `SpaceGrotesk_600SemiBold`. On ne règle donc jamais `fontWeight` (l'épaisseur) dans les styles. On choisit directement la bonne police. Sinon, Android ajoute un faux gras par-dessus et le texte devient flou.

Le chiffre dans le nom indique l'épaisseur : 400 = normal, 500 = moyen, 600 = demi-gras, 700 = gras.

**Pourquoi `useFonts` et pas l'autre méthode de la doc Expo ?**
La doc Expo propose aussi d'intégrer les polices « en dur » dans l'app au moment de la construire. C'est un peu plus rapide au démarrage, mais **ça ne fonctionne pas dans Expo Go**. Or c'est Expo Go qu'on utilise pour tester. `useFonts` fonctionne partout.

On a aussi ajouté, dans le même fichier :

```tsx
<StatusBar style="dark" />
<Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.surface } }} />
```

- `StatusBar style="dark"` : l'heure, la batterie et le réseau, en haut de l'écran, s'affichent en noir, lisibles sur notre fond clair.
- `contentStyle: { backgroundColor: Colors.surface }` : tous les écrans ont par défaut le fond crème des maquettes.
- `<> … </>` : un **fragment**. Un composant ne peut renvoyer qu'un seul élément. Le fragment est une enveloppe invisible qui permet d'en regrouper deux.

### 2.3 Le composant `AppText` : `orbit/src/components/app-text.tsx`

À utiliser **à la place** du `Text` de React Native, pour que tous les textes suivent le design system.

```tsx
export function AppText({ variant = 'body', color = Colors.ink, style, ...rest }: AppTextProps) {
  return <Text style={[Typography[variant], { color }, style]} {...rest} />;
}
```

- `{ variant = 'body', color = Colors.ink, style, ...rest }` : on récupère les props reçues. `= 'body'` donne une **valeur par défaut** : si on n'en précise pas, le texte est en style `body`.
- `...rest` : « tout le reste ». Ce sont les props qu'on ne traite pas nous-mêmes, et qu'on transmet telles quelles au `Text` d'origine avec `{...rest}`. Les trois points s'appellent l'**opérateur de décomposition** (*spread*).
- `style={[A, B, C]}` : React Native accepte une liste de styles. Ils s'appliquent dans l'ordre, et le dernier gagne en cas de conflit. On peut donc ajuster un cas particulier sans casser le style de base.
- `{ color }` est un raccourci de `{ color: color }`.

Utilisation :

```tsx
<AppText variant="titleLg">Mes abonnements</AppText>
<AppText variant="caption" color={Colors.inkMuted}>Demain</AppText>
```

Les variantes disponibles sont `amountHero`, `titleLg`, `titleMd`, `amount`, `monogram`, `bodyLg`, `body`, `label`, `caption` et `overline`. Ce sont celles des maquettes.

### 2.4 Le composant `Button` : `orbit/src/components/button.tsx`

Un bouton en forme de pilule, haut de 52 pixels, en trois versions :

| Variante | Apparence | Usage prévu |
| --- | --- | --- |
| `primary` (par défaut) | Fond vert lime, texte foncé | « Ajouter », « Se connecter » |
| `secondary` | Fond blanc, bordure grise | « Modifier », « Annuler » |
| `danger` | Fond rose pâle, texte rouge | « Supprimer » |

```tsx
<Button label="Ajouter" onPress={handleAdd} />
<Button label="Supprimer" variant="danger" onPress={handleDelete} />
<Button label="Ajouter" onPress={handleAdd} disabled />
```

- `onPress={handleAdd}` : la fonction à lancer quand on appuie.
- `disabled` : écrit seul, sans valeur, il vaut `true`. Le bouton devient pâle et l'appui n'a plus d'effet. Le cahier des charges l'exige pour « Ajouter » tant que le formulaire est invalide.

Le bouton s'appuie sur `Pressable`, le composant de React Native qui détecte les appuis. Son style est une fonction :

```tsx
style={({ pressed }) => [ … ]}
```

React Native appelle cette fonction en lui disant si le doigt est posé (`pressed` vaut `true`) ou non. Pendant l'appui, le bouton fonce légèrement et rétrécit à 97 %, comme dans les maquettes. L'utilisateur voit ainsi que son geste a été pris en compte.

`role="button"` et `aria-disabled` servent à l'**accessibilité**. Les lecteurs d'écran (VoiceOver sur iPhone, TalkBack sur Android) annoncent alors « Ajouter, bouton, désactivé » aux personnes malvoyantes.

### 2.5 Le composant `TextField` : `orbit/src/components/text-field.tsx`

Un champ de saisie avec son libellé au-dessus et, si besoin, un message d'erreur en rouge en dessous.

```tsx
<TextField
  label="Nom du service"
  placeholder="Netflix"
  value={name}
  onChangeText={setName}
  error={nameError}
/>
```

- `placeholder` : le texte gris affiché quand le champ est vide.
- `value` et `onChangeText` : le champ affiche `name`, et chaque lettre tapée appelle `setName` avec le nouveau texte. On dit que le champ est **contrôlé** : c'est notre code qui décide de ce qu'il contient.
- `error` : s'il contient un texte, la bordure devient rouge et le message s'affiche dessous. C'est la règle F2 du cahier des charges : « un message d'erreur s'affiche sous chaque champ invalide ».

Le champ se souvient s'il est sélectionné :

```tsx
const [focused, setFocused] = useState(false);
```

`focused` vaut `false` au départ. Quand on touche le champ, `setFocused(true)` passe la bordure en noir et plus épaisse, comme dans la maquette.

Une syntaxe à repérer : `onFocus?.(event)`. Le `?.` veut dire « si cette fonction existe, appelle-la, sinon ne fais rien ». L'écran qui utilise le champ n'est pas obligé de fournir `onFocus`.

Une autre : `{error ? ( … ) : null}`. C'est une **condition ternaire** : « si `error` contient quelque chose, affiche le message, sinon n'affiche rien ».

### 2.6 Le composant `Screen` : `orbit/src/components/screen.tsx`

L'enveloppe de chaque écran : fond crème, marges de 16 pixels à gauche et à droite, et respect de la safe area.

```tsx
<Screen>
  … contenu de l'écran …
</Screen>
```

Il utilise `SafeAreaView` de la bibliothèque `react-native-safe-area-context`. React Native possède aussi son propre `SafeAreaView`, mais sa documentation le marque comme **déprécié** : il est appelé à disparaître et ne fonctionne bien que sur iPhone. Expo Router configure déjà `react-native-safe-area-context`, il n'y a rien à ajouter.

`children` est une prop spéciale de React. C'est ce qu'on place **entre** la balise ouvrante `<Screen>` et la balise fermante `</Screen>`.

### 2.7 L'écran de test : `orbit/src/app/design-system.tsx`

Un écran temporaire qui affiche toutes les briques : les 10 styles de texte, les 8 couleurs de tag, les boutons et les champs. Il sert à comparer avec les maquettes. **Il sera supprimé à l'étape 06**, quand le vrai accueil existera.

### 2.8 Ta maquette d'accueil : `orbit/src/app/index.tsx`

Les noms des couleurs ont changé : `colors.text` est devenu `Colors.ink`, `colors.primary` est devenu `Colors.lime`, etc. La maquette a donc été mise à jour avec les nouveaux noms. Le code du thème sombre a été retiré. L'affichage est identique à avant.

Elle utilise encore ses propres tailles de texte, et la police du téléphone. C'est normal : elle sera reconstruite avec `AppText` et les vraies données à l'étape 06.

### 2.9 Fichier supprimé

`orbit/src/global.css` : il ne servait qu'à la version web du modèle Expo, et Orbit est une app mobile.

---

## 3. Règle à retenir pour la suite

Dans un écran, on ne doit jamais voir :

```tsx
<Text style={{ color: '#14152B', fontSize: 15 }}>…</Text>
```

mais toujours :

```tsx
<AppText variant="body">…</AppText>
```

Et pour une couleur ou un espacement dans un style : `Colors.…`, `Spacing[…]`, `Radius.…`.

---

## 4. Vérifier que ça marche

Depuis le dossier `orbit` :

| Commande | Résultat attendu |
| --- | --- |
| `npx tsc --noEmit` | Aucun message |
| `npx expo lint` | Aucun message d'erreur |
| `npx expo start` | Un QR code |

Avec Expo Go, l'app s'ouvre sur la maquette d'accueil, comme avant.

**Pour voir l'écran de test** : Expo Go ne permet pas d'y aller directement par un lien. Le plus simple est de l'ouvrir temporairement à la place de l'accueil.

1. Renomme `src/app/index.tsx` en `src/app/index-maquette.tsx`.
2. Renomme `src/app/design-system.tsx` en `src/app/index.tsx`.
3. Dans le terminal où tourne Expo, appuie sur `r` pour recharger l'app.
4. Remets les deux noms comme avant une fois la vérification faite.

Tu dois voir :

- les titres et montants dans une police aux formes géométriques, dont le « 1 » a un petit crochet en haut (Space Grotesk) ;
- les textes courants dans une police plus ronde (Plus Jakarta Sans) ;
- 8 carrés de couleur avec un « N » blanc ;
- un bouton vert, un bouton vert pâle (désactivé), un bouton blanc bordé et un bouton rose avec texte rouge ;
- deux champs, dont le second avec une bordure et un message rouges.

---

## 5. Ce qui reste à surveiller

- **Vérifié sur simulateur iPhone uniquement.** La typographie, les couleurs de tag et les boutons « Ajouter » ont été contrôlés par capture d'écran. Les boutons secondaire et danger et les champs, plus bas sur l'écran de test, n'ont pas été vus. Il reste aussi à tester sur Android.
- **La 8e couleur de tag** (vert `#3F7D20`) n'est pas dans les maquettes. Elle a été ajoutée pour compléter la palette du cahier des charges.
- **Les maquettes ne montrent pas les boutons secondaire et danger en grand format.** Leur style est déduit des autres éléments des maquettes : bordure des puces de tag pour le secondaire, couleurs du badge d'erreur pour le danger.
- **Le dossier vide `orbit/src/app/g/`** existait avant cette étape. Il n'a pas été touché. Tu peux le supprimer s'il ne sert à rien.

---

## Pour aller plus loin

- Polices avec Expo : https://docs.expo.dev/develop/user-interface/fonts/
- `Pressable` (React Native 0.88) : https://reactnative.dev/docs/pressable
- `TextInput` (React Native 0.88) : https://reactnative.dev/docs/textinput
- Accessibilité dans React Native : https://reactnative.dev/docs/accessibility
- Ombres avec `boxShadow` : https://reactnative.dev/docs/view-style-props
- Safe area avec Expo SDK 58 : https://docs.expo.dev/versions/v58.0.0/sdk/safe-area-context/
