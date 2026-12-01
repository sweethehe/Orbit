# Comprendre Orbit : le guide

Ce guide explique l'app telle qu'elle est **aujourd'hui**. Il part de zéro : les bases du langage, puis React, React Native, Expo et Supabase. Il se termine par le code d'Orbit, fichier par fichier, et par ce qui se passe quand on touche l'écran.

Dernière mise à jour : après l'étape 22 (build installable et recette, 1er déc.).

---

## Comment lire ce guide

Les docs numérotées (`00-mise-en-place` à `22-recette`) sont un **journal de bord**. Chacune raconte ce qui a été fait à une étape. Un fichier décrit à l'étape 6 a souvent changé aux étapes 9, 12 ou 14. C'est pour ça qu'on s'y perd : le journal ne montre pas l'état actuel.

Ce guide montre l'**état actuel**. Il est mis à jour à chaque étape. Quand le code change, ce guide change avec lui.

Ordre conseillé :

1. Parties 1 à 4 : les bases. Lis-les une fois, sans chercher à tout retenir. Reviens-y quand un mot te bloque.
2. Partie 5 : la carte du projet. Elle dit à quoi sert chaque dossier et chaque fichier.
3. Partie 6 : les parcours. On suit ce qui se passe, fichier après fichier, quand l'app s'ouvre, quand on ajoute un abonnement, etc. C'est la partie la plus utile pour l'oral.
4. Partie 8 : le lexique, pour retrouver un mot vite.
5. Partie 9 : l'accessibilité, technique par technique, avec la phrase à dire à l'oral.

Garde le code ouvert à côté. Chaque extrait de ce guide est copié du vrai code, avec le nom du fichier.

---

## Partie 1 — Les bases du langage

Orbit est écrit en **TypeScript**. C'est du JavaScript (le langage du web) avec des **types** en plus : on précise si une valeur est un texte, un nombre, etc. L'ordinateur vérifie alors qu'on ne mélange pas tout.

Les fichiers `.ts` contiennent du TypeScript. Les fichiers `.tsx` contiennent du TypeScript **et** de l'interface (des balises comme `<View>`), voir partie 2.

### 1.1 Ranger une valeur : `const` et `let`

```ts
const name = 'Netflix';
let periods = 0;
periods += 1;
```

- `const` crée une boîte avec une étiquette (`name`) et y met une valeur. Elle ne changera plus.
- `let` crée une boîte dont on peut changer le contenu plus tard. `periods += 1` veut dire « ajoute 1 à periods ».
- Le `;` termine une instruction, comme un point en fin de phrase.

Dans Orbit, presque tout est en `const`. On utilise `let` seulement quand une valeur doit vraiment évoluer, comme le compteur de `upcomingBillingDates` (partie 6.4).

### 1.2 Les sortes de valeurs

| Sorte | Exemple | Nom TypeScript |
| --- | --- | --- |
| Texte | `'Netflix'` | `string` |
| Nombre | `13.49` | `number` |
| Vrai / faux | `true`, `false` | `boolean` |
| Rien | `null` | `null` |
| Liste | `['Mensuel', 'Annuel']` | `string[]` |
| Objet (une fiche avec des champs) | `{ name: 'Netflix', price: 13.49 }` | `{ name: string; price: number }` |

Un **objet** ressemble à une fiche bristol : chaque ligne a un nom et une valeur. On lit un champ avec un point : `sub.price` donne `13.49`.

Une **liste** (on dit aussi tableau) range des valeurs dans l'ordre. `subscriptions[0]` donne la première, car on compte à partir de 0.

Les textes s'écrivent entre `'…'`. Entre des accents graves `` `…` ``, on peut glisser une valeur avec `${…}` :

```ts
`J-${days}`          // si days vaut 3 : « J-3 »
```

### 1.3 Les fonctions

Une **fonction** est une recette : elle reçoit des ingrédients (les **paramètres**) et rend un résultat (avec `return`).

```ts
// lib/billing.ts
export function countdown(days: number): string {
  return days === 0 ? 'Aujourd’hui' : `J-${days}`;
}
```

- `function countdown` : on crée une recette nommée `countdown`.
- `(days: number)` : elle reçoit un ingrédient, `days`, qui doit être un nombre.
- `: string` après la parenthèse : elle rend un texte.
- `days === 0` : « days est-il égal à 0 ? ». On écrit toujours `===` (trois signes) pour comparer. Un seul `=` sert à ranger une valeur.
- `condition ? A : B` : si la condition est vraie, on prend A, sinon B. C'est un « si… sinon… » en une ligne.
- `export` : la fonction est utilisable depuis les autres fichiers.

On appelle la recette en écrivant son nom suivi des ingrédients : `countdown(3)` rend `'J-3'`.

**Fonction fléchée.** Une deuxième façon d'écrire une fonction, plus courte, très utilisée :

```ts
const openForm = () => router.push('/subscription-form');
```

`() =>` se lit « une fonction sans paramètre qui fait… ». Avec un paramètre : `(sub) => sub.is_paused`, c'est-à-dire « prends un abonnement, rends vrai s'il est en pause ».

### 1.4 Les types

Les types disent à quoi ressemble une valeur. On les écrit après un `:`.

```ts
// hooks/use-session.tsx
type SessionState = {
  session: Session | null;
  isLoading: boolean;
};
```

- `type SessionState = { … }` : on décrit la forme d'un objet et on lui donne un nom.
- `Session | null` : le `|` veut dire « ou ». La session est une `Session`, ou `null` quand personne n'est connecté.

D'autres symboles reviennent souvent :

- `label?: string` : le `?` rend le champ **facultatif**. On peut ne pas le donner.
- `Pick<Subscription, 'price' | 'billing_cycle'>` : « seulement ces champs-là d'un abonnement ». Une fonction de calcul dit ainsi de quoi elle a besoin, sans exiger un abonnement complet.

Les types n'existent que pendant l'écriture. Ils disparaissent quand l'app tourne. Ils servent à attraper les erreurs avant de lancer l'app : c'est ce que vérifie la commande `npx tsc --noEmit`.

### 1.5 Les petits symboles qui reviennent partout

| Écriture | Se lit | Exemple Orbit |
| --- | --- | --- |
| `a ?? b` | « a, ou b si a est vide (null) » | `sub.website ?? ''` : le site, ou un texte vide |
| `a?.b` | « le champ b de a, si a existe » | `subscription.tag?.color` : pas d'erreur si l'abonnement n'a pas de tag |
| `a && b` | « a et b » ; dans l'interface, « affiche b seulement si a » | `pressed && styles.pressed` |
| `a \|\| b` | « a ou b » | `fontsLoaded \|\| fontsError` |
| `!a` | « pas a » | `!session` : personne n'est connecté |
| `...obj` | « recopie tout le contenu de obj ici » | `{ ...theme, preference }` |
| `// texte` | un commentaire, ignoré par l'ordinateur | |

### 1.6 Travailler sur une liste

Ces outils prennent une liste et une petite fonction, et la passent sur chaque élément. On les voit partout dans `lib/`.

```ts
subs.filter((sub) => sub.is_paused)       // garde seulement ceux en pause
subs.map((sub) => sub.id)                 // transforme chaque abonnement en son identifiant
tags.find((tag) => tag.id === tagId)      // le premier tag qui a cet identifiant
tags.some((tag) => tag.name === 'Sport')  // vrai s'il y en a au moins un
```

`reduce` additionne une liste. Exemple réel, le total mensuel :

```ts
// lib/billing.ts
const cents = subs.reduce((sum, sub) => sum + monthlyCost(sub, today) * 100, 0);
```

On part de `0`. Pour chaque abonnement, on ajoute son coût mensuel (en centimes) à la somme. À la fin, `cents` vaut le total.

### 1.7 Déballer un objet

```ts
const { colors } = useTheme();
```

`useTheme()` rend un gros objet. Les accolades à gauche du `=` disent « sors-en seulement le champ `colors` et range-le dans une boîte `colors` ». C'est la **déstructuration**. On peut en sortir plusieurs : `const { session, isLoading } = useSession();`

Avec des crochets, c'est la même chose pour une liste : `const [name, setName] = useState('');` (voir 2.4).

### 1.8 `import` et `export`

Chaque fichier est une boîte fermée. Pour utiliser ce qu'un autre fichier a rendu disponible (`export`), on l'**importe** :

```ts
import { formatEuro, monthlySavings } from '@/lib/billing';
```

`@/` est un raccourci qui veut dire « le dossier `orbit/src/` ». Donc `@/lib/billing` désigne `orbit/src/lib/billing.ts`.

Quand l'import ne commence pas par `@/` ni par `.` (comme `'react-native'` ou `'date-fns'`), il vient d'une **bibliothèque** : du code écrit par d'autres, installé dans `orbit/node_modules/`.

### 1.9 Attendre une réponse : `async`, `await`, `try`, `catch`

Demander quelque chose à Supabase prend du temps : la question part sur internet, la réponse revient un peu plus tard. Une fonction qui attend ainsi s'écrit avec `async`, et on marque l'attente avec `await`.

```ts
// lib/subscriptions.ts
export async function deleteSubscription(id: string): Promise<void> {
  const { error } = await supabase.from('subscriptions').delete().eq('id', id);
  if (error) throw new Error(SAVE_ERROR);
  notifyChange();
}
```

- `async function` : cette fonction contient des attentes.
- `Promise<void>` : elle rend une **promesse**, un bon de retrait. Le résultat arrivera plus tard. `void` veut dire « pas de résultat, juste "c'est fait" ».
- `await` : « attends la réponse avant de passer à la ligne suivante ». Pendant ce temps, l'app ne se fige pas.
- `throw new Error(…)` : on **lance** une erreur, comme un signal d'alarme. La fonction s'arrête là.

Celui qui appelle la fonction attrape l'alarme avec `try` / `catch` :

```ts
// hooks/use-subscription-actions.ts
try {
  await deleteSubscription(sub.id);
} catch {
  failed(() => removeOne(sub));
  return false;
}
```

« Essaie de supprimer. Si l'alarme sonne, montre le toast d'erreur avec "Réessayer", et arrête-toi. »

---

## Partie 2 — React

**React** est une bibliothèque pour fabriquer des interfaces. Son idée centrale : on décrit à quoi l'écran doit ressembler **pour des données précises**. Quand les données changent, React redessine l'écran tout seul.

### 2.1 Le composant

Un **composant** est une fonction qui rend un morceau d'interface. Son nom commence par une majuscule. Voici le plus petit composant d'Orbit :

```tsx
// components/app-text.tsx
export function AppText({ variant = 'body', color, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  return <Text style={[type[variant], { color: color ?? colors.ink }, style]} {...rest} />;
}
```

`AppText` affiche un texte avec la bonne police et la bonne couleur du thème. Partout dans l'app, on écrit `<AppText>` au lieu de `<Text>` : toutes les polices viennent d'un seul endroit.

Un écran entier est aussi un composant. Il est fait de composants plus petits, eux-mêmes faits de plus petits encore, comme des briques LEGO.

### 2.2 Le JSX : écrire de l'interface dans le code

Les balises `<…>` dans un fichier `.tsx` s'appellent du **JSX**. Elles ressemblent à du HTML.

```tsx
<View style={styles.titleBlock}>
  <AppText variant="label" color={colors.inkMuted}>
    {today}
  </AppText>
  <AppText variant="titleLg" role="heading">
    Mes abonnements
  </AppText>
</View>
```

- `<View>…</View>` : une boîte qui contient d'autres éléments.
- `variant="label"` : un réglage avec un texte fixe, entre guillemets.
- `color={colors.inkMuted}` : un réglage calculé. Les **accolades** `{ }` veulent dire « ici, c'est du code, pas du texte ».
- `{today}` entre deux balises : affiche la valeur de `today`.
- `<Composant />` avec `/>` : une balise sans contenu, qui se ferme toute seule.

**Afficher selon une condition.** Deux formes :

```tsx
{savings > 0 ? <BandeauEconomies /> : null}   // si… sinon rien
{pressed && styles.pressed}                   // seulement si pressed est vrai
```

**Afficher une liste.** On transforme chaque donnée en balise avec `map`. React exige une `key` unique pour reconnaître chaque élément :

```tsx
{tags.map((tag) => (
  <Chip key={tag.id} label={tag.name} … />
))}
```

**Double accolade `{{ }}`.** Les accolades extérieures disent « du code ». Les intérieures créent un objet. `style={{ flex: 1 }}` passe donc l'objet `{ flex: 1 }`.

### 2.3 Les props : les réglages d'un composant

Les **props** sont les valeurs qu'on donne à un composant, comme les réglages d'un appareil. Dans `<Button label="Réessayer" onPress={refresh} />`, `label` et `onPress` sont des props.

Le composant les reçoit dans ses parenthèses :

```tsx
// components/button.tsx
type ButtonProps = {
  label: string;
  // Absent pour un bouton affiché avant que son écran existe (il ne fait alors rien).
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: SymbolViewProps['name'];
  // Bouton qui partage une rangée à parts égales (pied de la fiche détail). Sans marge intérieure,
  // comme la maquette : avec 24 points de chaque côté, « Mettre en pause » passait sur deux lignes.
  inRow?: boolean;
  // « busy » : envoi en cours, une petite planète tourne à la place du texte (Connexion, Inscription).
  // « done » : enregistré, une coche s'affiche (formulaire). Le bouton ignore alors les appuis.
  status?: 'busy' | 'done';
};

export function Button({ label, onPress, variant = 'primary', disabled = false, icon, inRow = false, status }: ButtonProps) {
```

- `ButtonProps` liste les réglages possibles. Le `?` les rend facultatifs.
- `onPress?: () => void` : une **fonction** que le bouton appellera quand on le touche. Le bouton ne sait pas ce qu'elle fait. C'est l'écran qui décide.
- `variant = 'primary'` : une valeur par défaut, si l'écran n'en donne pas.
- `status?: 'busy' | 'done'` : soit l'un, soit l'autre de ces deux mots, soit rien.

Cette idée est essentielle : **un composant reçoit des fonctions et les appelle au bon moment**. Les noms `onPress`, `onDelete`, `onClose` se lisent « quand on appuie », « quand on supprime », « quand on ferme ».

### 2.4 Le state : la mémoire d'un composant

Un composant se souvient de valeurs qui changent pendant qu'on utilise l'écran : le texte tapé, le tag choisi, une fenêtre ouverte ou fermée. C'est son **state** (état).

```tsx
// app/(app)/(tabs)/index.tsx
const [query, setQuery] = useState('');
```

- `useState('')` crée une mémoire, vide au départ (`''`).
- Il rend deux choses : la valeur actuelle (`query`) et une fonction pour la changer (`setQuery`).
- On ne modifie jamais `query` directement. On appelle `setQuery('net')`. React note la nouvelle valeur et **redessine** le composant.

Exemple : la barre de recherche reçoit `value={query}` et `onChangeText={setQuery}`. À chaque lettre tapée, `setQuery` est appelé, l'écran est redessiné, et la liste filtrée change.

### 2.5 Redessiner : ce qu'il faut retenir

Quand le state change, React **relance toute la fonction du composant**, de haut en bas. Toutes les lignes sont recalculées avec les nouvelles valeurs.

C'est pour ça qu'on peut écrire dans l'écran d'accueil :

```tsx
const savings = monthlySavings(subscriptions);
const visible = filterSubscriptions(sortSubscriptions(subscriptions), activeTag?.id ?? null, query);
```

Ces lignes ne sont pas « gardées ». Elles sont refaites à chaque dessin, donc toujours justes. C'est aussi la raison de la règle du projet : **rien de calculé n'est stocké en base**. Le total, la prochaine échéance ou les économies se recalculent à chaque affichage à partir des données de base.

### 2.6 Les effets : faire quelque chose après l'affichage

Certaines actions ne dessinent rien : lire une préférence sur le téléphone, écouter un événement, cacher l'écran de démarrage. On les place dans un **effet**.

```tsx
// app/(app)/(tabs)/index.tsx
useEffect(() => {
  AsyncStorage.getItem(SWIPE_HINT_KEY).then((value) => setHintSeen(value === 'true'));
}, []);
```

- `useEffect(fonction, [liste])` : « après l'affichage, lance cette fonction ».
- La liste à la fin dit **quand la relancer**. `[]` vide : une seule fois, à l'ouverture de l'écran. `[ready]` : chaque fois que `ready` change.
- Si la fonction rend une autre fonction, celle-ci est appelée quand l'écran disparaît. Elle sert à faire le ménage, par exemple arrêter d'écouter un événement (voir `use-session.tsx`).

### 2.7 Les hooks

Les fonctions qui commencent par `use` (`useState`, `useEffect`, `useTheme`…) s'appellent des **hooks** (crochets). Ce sont les outils qui donnent à un composant une mémoire, des effets ou l'accès à des données partagées.

Deux règles : on ne les appelle qu'à l'intérieur d'un composant ou d'un autre hook, et toujours tout en haut, jamais dans un `if`.

On peut fabriquer ses propres hooks en regroupant d'autres hooks. Orbit en a huit, dans `src/hooks/`. Par exemple `useSubscriptions()` charge les abonnements et les tags, et rend `{ subscriptions, tags, view, offlineBanner, refresh }`. Trois écrans l'utilisent sans réécrire le chargement.

Deux autres hooks de React apparaissent dans le code :

- `useCallback(fonction, [liste])` : garde la même fonction d'un dessin à l'autre, au lieu d'en recréer une. Utile quand un effet dépend de cette fonction, sinon l'effet se relancerait à chaque dessin.
- `useRef(valeur)` : une mémoire qui **ne redessine pas** quand elle change. Orbit s'en sert pour retenir la ligne glissée ouverte (`openRow`), le minuteur d'un toast, l'heure du départ en arrière-plan (`backgroundAt`, 6.10), ou l'état du réseau d'avant (`wasOffline`, 6.12). On lit et on change la valeur avec `.current`.
- `useEffectEvent(fonction)` : fabrique une fonction qu'on appelle seulement depuis un effet, ou depuis un écouteur installé par un effet. Elle lit toujours les dernières valeurs du composant, sans être mise dans la liste `[…]` de l'effet. Orbit s'en sert pour lancer Face ID tout seul (`promptOnce`, 6.10).

### 2.8 Le contexte : partager une valeur avec toute l'app

Le thème (clair ou sombre) et la session (qui est connecté) servent à presque tous les écrans. Les passer de prop en prop à travers dix composants serait pénible.

Le **contexte** règle ça. Analogie : une station de radio. Un **Provider** (émetteur) diffuse une valeur. N'importe quel composant placé à l'intérieur peut la capter.

```tsx
// hooks/use-session.tsx
const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  // … garde la session dans un state …
  return <SessionContext value={{ session, isLoading }}>{children}</SessionContext>;
}

export function useSession(): SessionState {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession doit être utilisé à l’intérieur de SessionProvider');
  return value;
}
```

- `createContext` crée la fréquence radio.
- `SessionProvider` émet `{ session, isLoading }` à tout ce qu'il contient. `children` désigne justement « tout ce qui est placé entre ses balises ».
- `useSession()` capte la fréquence. `use(…)` est la fonction de React qui lit un contexte.

Orbit a trois contextes : le thème (`ThemeProvider`), la session (`SessionProvider`) et les toasts (`ToastProvider`). Ils sont posés tout en haut de l'app (partie 6.1).

---

## Partie 3 — React Native et Expo

### 3.1 React Native : React pour le téléphone

React tout seul fabrique des pages web. **React Native** utilise la même méthode (composants, props, state) mais affiche de vrais éléments iOS et Android. Une `<View>` devient une vraie vue iPhone. Un `<Text>` devient un vrai texte iPhone.

Les briques de base utilisées dans Orbit :

| Brique | Rôle | Où on la voit |
| --- | --- | --- |
| `View` | une boîte, pour ranger et espacer | partout |
| `Text` (via `AppText`) | du texte. Tout texte doit être dans un `Text` | partout |
| `Pressable` | une zone qu'on peut toucher (`onPress`, `onLongPress`) | boutons, lignes, puces |
| `TextInput` (via `TextField`) | un champ de saisie | connexion, formulaire, profil |
| `ScrollView` | une zone qui défile | formulaire, détail, profil |
| `FlatList` | une liste qui défile, efficace pour beaucoup de lignes | accueil |
| `Modal` | une fenêtre posée par-dessus l'écran | confirmation de suppression, feuille de tag, écran verrouillé |
| `Switch` | un interrupteur | profil |
| `KeyboardAvoidingView` | pousse le contenu pour que le clavier ne le cache pas | connexion, formulaire |
| `SafeAreaView` | évite l'encoche et la barre du bas de l'iPhone | chaque écran |

### 3.2 Les styles

On ne fait pas de CSS. Le style est un objet JavaScript, souvent regroupé en bas du fichier :

```tsx
const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: space[6],
    bottom: space[4],
    width: size.fab,
    height: size.fab,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

Les mesures sont en **points** (pas en pixels), sans unité. Les valeurs ne sont jamais écrites en dur : elles viennent de `constants/theme.ts` (`space`, `size`, `radius`). Changer l'espacement de l'app se fait donc à un seul endroit.

**Ranger les éléments : flexbox.** Par défaut, les enfants d'une `View` s'empilent de haut en bas.

- `flexDirection: 'row'` : les aligne de gauche à droite (une ligne d'abonnement : icône, texte, prix).
- `flex: 1` : « prends toute la place qui reste ».
- `gap: space[3]` : l'espace entre les enfants.
- `alignItems: 'center'` / `justifyContent: 'center'` : centre les enfants.

**Plusieurs styles à la fois.** On donne une liste, les derniers l'emportent :

```tsx
style={[styles.row, { backgroundColor: colors.surfaceRaised }, pressed && styles.pressed]}
```

Les couleurs sont souvent ajoutées ainsi, au moment du dessin, parce qu'elles dépendent du thème clair ou sombre.

### 3.3 Expo

**Expo** est une boîte à outils autour de React Native. Elle fournit :

- des modules prêts à l'emploi (polices, icônes, navigateur intégré, notifications, Face ID) ;
- le serveur de développement (`npx expo start --port 8082`) qui envoie le code au téléphone et le recharge quand il change ;
- **Expo Go**, une app qui sait lancer ton code sans le compiler. Pratique, mais elle ne contient que les modules d'Expo prévus d'avance.

Depuis l'étape 15, on utilise un **build de développement** : une vraie app « Orbit » compilée sur ton Mac avec `npx expo run:ios` (ou `npx expo run:android`). Elle remplace Expo Go et contient nos modules natifs, comme `expo-notifications` et `expo-local-authentication`. Les réglages natifs passent par les **plugins** déclarés dans `app.json` : on ne modifie jamais les dossiers `ios/` et `android/`, qui sont régénérés. Le chemin du projet ne doit pas contenir d'accent, sinon `pod install` échoue (doc 15, partie 6.4).

**Refaire un build ou recharger ?** On refait un build (`npx expo prebuild --platform ios`, puis `npx expo run:ios --device`) seulement quand on ajoute un module natif ou qu'on change un réglage natif dans `app.json` (plugin, permission, phrase Face ID) : ces réglages sont gravés dans l'app installée. Le `prebuild` est indispensable : si le dossier `ios/` existe déjà, `run:ios` ne relit pas `app.json` (doc 16, partie 6.1). Pour tout changement dans `src/`, Metro recharge le code dans l'app déjà installée (à l'enregistrement, ou `r` dans le terminal de Metro). Sur l'iPhone, Metro doit tourner sur le port 8081 (`npx expo start`), sinon l'app affiche « No script URL provided ».

### 3.4 Expo Router : un fichier = un écran

Expo Router fabrique la navigation à partir des fichiers de `src/app/`. Le chemin du fichier devient l'adresse de l'écran.

```
src/app/
├── _layout.tsx                 cadre de toute l'app
├── sign-in.tsx                 /sign-in      Connexion
├── sign-up.tsx                 /sign-up      Inscription
└── (app)/                      écrans réservés aux personnes connectées
    ├── _layout.tsx             cadre : toasts, rappels + pile d'écrans
    ├── subscription-form.tsx   /subscription-form   Nouvel / Modifier l'abonnement
    ├── subscription/[id].tsx   /subscription/123    Détail d'un abonnement
    └── (tabs)/                 les 3 onglets
        ├── _layout.tsx         la barre d'onglets
        ├── index.tsx           /             Abonnements (accueil)
        ├── statistics.tsx      /statistics   Statistiques
        └── profile.tsx         /profile      Profil
```

Trois conventions à connaître :

- **`_layout.tsx`** n'est pas un écran. C'est le **cadre** des écrans de son dossier : il décide comment on passe de l'un à l'autre (pile, onglets) et ce qui les entoure.
- **`(app)`, `(tabs)`** : un nom entre parenthèses est un **groupe**. Il range des fichiers sans apparaître dans l'adresse. `(tabs)/statistics.tsx` a pour adresse `/statistics`.
- **`[id]`** entre crochets : une partie variable de l'adresse. `/subscription/abc` ouvre `subscription/[id].tsx` avec `id = 'abc'`. L'écran le lit avec `useLocalSearchParams()`.

Deux façons de ranger les écrans dans un cadre :

- **`Stack`** (pile) : chaque nouvel écran se pose sur le précédent, comme une pile d'assiettes. `router.push('/subscription-form')` pose un écran. `router.back()` retire celui du dessus.
- **`Tabs`** (onglets) : des écrans côte à côte, choisis par la barre du bas.

**Le garde : `Stack.Protected`.** Le cadre principal montre `(app)` seulement si quelqu'un est connecté, et `sign-in` / `sign-up` seulement si personne ne l'est (partie 6.1). Se connecter ou se déconnecter change donc d'écran tout seul.

### 3.5 iOS et Android : même code, deux systèmes

React Native demande à iOS ou à Android de dessiner chaque élément. Les deux reçoivent les mêmes styles, mais ne les dessinent pas tout à fait pareil. Exemple vécu (doc 17b) : Android peint le fond d'une vue qui a un contour et des coins arrondis 0,8 pixel plus petit qu'elle, pour que le contour le recouvre. Avec un contour transparent, ce qui est dessous apparaît en liseré. iOS ne le fait pas. C'est pour ça qu'on teste chaque écran sur les deux systèmes.

Quand un texte doit changer selon le système, on lit `Platform.OS`, qui vaut `'ios'` ou `'android'` :

```tsx
// app/(app)/(tabs)/profile.tsx
{Platform.OS === 'ios' ? 'Verrouiller avec Face ID' : 'Verrouiller avec l’empreinte'}
```

### 3.6 Les animations et les gestes : Reanimated

Les gestes (glisser une ligne) et les animations (barre du toast) tournent sur un fil à part, le **fil d'interface**, pour rester fluides même quand l'app calcule autre chose. Ils utilisent la bibliothèque `react-native-reanimated` :

- une **valeur partagée** (`SharedValue`) est un nombre que ce fil lit et modifie à chaque image ; on le lit avec `.value`. Exemple : `translation`, le déplacement d'une ligne qu'on glisse (0 fermée, positif à droite, négatif à gauche) ;
- `useAnimatedStyle(() => ({ … }))` fabrique un style recalculé à chaque image à partir de ces valeurs ;
- seul un composant « animé » sait lire ce style : `Animated.View`, ou un composant transformé une fois avec `Animated.createAnimatedComponent(Pressable)`.

Analogie : un tableau d'affichage mis à jour 60 fois par seconde, que les styles animés consultent à chaque fois.

Pour faire bouger une valeur dans le temps :

- `withTiming(1, { duration: 600 })` : va jusqu'à 1 en 600 ms ;
- `withRepeat(…, -1)` : recommence sans fin (les illustrations de la présentation) ;
- `withSequence(a, b)` : joue `a` puis `b` (le rebond de l'icône d'onglet) ;
- `interpolate` et `interpolateColor` : une règle de trois automatique, qui transforme une valeur en une autre (une position de défilement en largeur de point, 0 → 1 en vert → orange).

Pour faire apparaître et disparaître un élément, sans compter soi-même :

- `entering={FadeIn}` sur un `Animated.View` : comment il arrive la première fois qu'il est affiché ;
- `exiting={FadeOut}` : comment il part quand on le retire ;
- `LinearTransition` : quand il change de place, il glisse au lieu de sauter. Sur une liste, on le donne à `Animated.FlatList` par `itemLayoutAnimation`.

Autres outils utilisés :

- `withSpring` : un mouvement de ressort, qui dépasse un peu sa cible puis revient (les feuilles qui montent) ;
- `useAnimatedProps` : anime une propriété d'un dessin SVG, par exemple la longueur visible d'un arc (les anneaux qui se dessinent) ;
- `sv.set(…)` et `sv.get()` : écrire et lire une valeur partagée, comme `.value`, sous la forme que le React Compiler accepte hors d'un effet ;
- pour un **nombre qui défile** (le total), Reanimated n'a pas d'outil : on utilise `requestAnimationFrame`, une fonction de base de React Native appelée avant chaque image de l'écran (`hooks/use-count-up.ts`).

**« Réduire les animations »**, le réglage d'accessibilité du téléphone, se lit avec `useReducedMotion()`, au lancement de l'app. Activé, Reanimated saute d'office à la fin de chaque animation. Orbit veut des fondus à la place : `lib/animations.ts` choisit un fondu et le marque « à jouer quand même » (`ReduceMotion.Never`) (doc 20).

---

### 3.7 Savoir si le téléphone a du réseau : `expo-network`

Le module `expo-network` (installé à l'étape 18) répond à deux questions : le téléphone est-il **branché** à un réseau (`isConnected`), et ce réseau mène-t-il à **internet** (`isInternetReachable`) ? Sur iPhone, la documentation précise que la deuxième réponse est toujours la même que la première.

Orbit l'utilise de deux façons :

- `getNetworkStateAsync()` : une question ponctuelle, « là, maintenant ? ». Enveloppée dans `checkOffline()` (`hooks/use-network.ts`).
- `addNetworkStateListener()` : installe un **écouteur**. Analogie : s'inscrire pour recevoir un SMS quand un colis arrive, au lieu d'aller voir la boîte aux lettres. Chaque changement du réseau est signalé.

Sur le simulateur iOS, l'écouteur a signalé la coupure mais pas le retour du réseau (test du 30 nov., doc 18). Tant qu'on est hors-ligne, Orbit repose donc la question toutes les 3 secondes. Les deux façons sont réunies dans le hook `useOnReconnect` (`hooks/use-network.ts`).

C'est un module natif : il a fallu refaire le build de développement (3.3). Expo Go le contient déjà.

### 3.8 L'icône de l'app

L'icône de l'écran d'accueil n'est pas dans le code JavaScript : elle est **gravée dans l'app au build**, à partir de `app.json`. Metro ne la change pas ; il faut `prebuild` puis un build (3.3). Expo Go montre toujours sa propre icône.

Chaque système a ses règles :

| Système | Réglage dans `app.json` | Ce qu'on fournit |
| --- | --- | --- |
| iPhone | `ios.icon` : `{ light, dark }` | deux PNG carrés de 1024 × 1024, sans transparence : le logo sur le fond clair, et sur le fond sombre (icônes sombres de l'écran d'accueil, iOS 18 et plus). iOS arrondit les coins. |
| Android 8 et plus | `android.adaptiveIcon` | une **icône adaptative** en deux couches : un premier plan (`foregroundImage`, le logo sur fond transparent) et un fond (`backgroundColor`). Chaque marque découpe sa forme (cercle, carré arrondi…). |
| Android 13 et plus | `android.adaptiveIcon.monochromeImage` | le logo d'une seule couleur, que le téléphone teinte quand les « icônes à thème » sont activées |
| Android 7 | `icon` (général) | l'icône « ancienne manière », d'un seul morceau |

**La zone de sécurité.** Doc Android : couches de 108 × 108 dp, dont le lanceur ne montre que les 72 du centre ; logo entre 48 et 66 dp, le carré central que rien ne coupe. Le logo d'Orbit y mesure 50 dp (474 pixels sur 1024). Sur iPhone, qui montre toute l'image, il fait 600 pixels sur 1024.

Les images sont le logo du splash (`animated-splash.tsx`) aux couleurs de `theme.ts`, converties de SVG en PNG avec Chrome sans fenêtre (doc 20b). Android ne prévoit pas d'icône sombre.

Le modèle Expo utilisait un dossier `.icon`, fabriqué avec l'app Icon Composer d'Apple (effet « verre » d'iOS récent). Orbit utilise des PNG, décrits par la doc d'Expo et faits à partir du SVG ; détail et raison dans la doc 20b.

### 3.9 Les trois sortes de builds, et l'app à donner

| Build | Commande (depuis `orbit/`) | Code JavaScript | Sert à |
| --- | --- | --- | --- |
| Développement | `npx expo run:ios` / `run:android` | demandé à Metro à chaque ouverture | travailler : le code se recharge à l'enregistrement |
| Release, iPhone | `npx expo run:ios --configuration Release --device` | embarqué dans l'app | la démo sur ton iPhone, sans Metro ni réseau local |
| Release, Android (APK) | `npx expo run:android --variant release --no-install --no-bundler` | embarqué dans l'app | le fichier à installer sur un autre téléphone |

**L'APK** est le fichier d'installation Android : `orbit/android/app/build/outputs/apk/release/app-release.apk`. On l'envoie sur un téléphone (Google Drive, câble) et on le touche pour installer. Il est signé avec la clé de débogage du modèle : suffisant pour l'installer à la main, pas pour le Play Store. Il contient le code des quatre sortes de processeurs (ABI), d'où ses 106 Mo.

**Les clés dans le build.** Au build, Expo remplace chaque `process.env.EXPO_PUBLIC_…` par sa valeur lue dans `orbit/.env`, sur le Mac. Le fichier `.env` n'est jamais dans le dépôt. L'app embarque l'adresse du projet et la **clé publique**, comme toute app Supabase ; la RLS protège les données (4.3).

**Pourquoi pas EAS Build**, le service d'Expo qui fabrique l'app sur ses serveurs ? Il demande un compte Expo et un fichier `eas.json`, et il ne reçoit pas les fichiers ignorés par git : il faudrait recopier les clés chez lui. L'APK local donne le même fichier installable sans tout ça (doc 22, partie 2).

**Sur iPhone, sans compte développeur payant**, Xcode signe l'app avec une « Personal Team » : l'app ne s'installe que sur tes propres appareils, et l'autorisation (le profil d'approvisionnement) expire au bout de **7 jours**. Ensuite, Orbit ne s'ouvre plus jusqu'au prochain `run:ios` depuis le Mac. Donner l'app à d'autres iPhone (TestFlight, ad hoc) demande le programme payant d'Apple (doc 22, partie 5).

## Partie 4 — Supabase

Orbit ne garde pas les abonnements sur le téléphone. Ils sont sur un serveur, chez **Supabase**. C'est ce qui permet de retrouver ses données sur un autre téléphone.

### 4.1 La base de données

Une **base de données** range les informations en **tables**, comme des feuilles de tableur. Chaque **ligne** est un élément, chaque **colonne** une information.

Orbit a deux tables, décrites dans `orbit/supabase/schema.sql` puis complétées par `migration-01.sql` :

**`tags`** : `id`, `user_id` (à qui il appartient), `name`, `color` (un nom de la palette, comme `coral`), `created_at`.

**`subscriptions`** : `id`, `user_id`, `name`, `price`, `billing_cycle` (`monthly` ou `yearly`), `start_date`, `tag_id` (le tag choisi, ou rien), `website`, `is_paused`, `paused_at`, `is_trial`, `manage_url`, `created_at`, `updated_at`.

Quelques règles sont vérifiées **par la base elle-même**, même si l'app se trompait :

- `price > 0`, nom de 1 à 50 caractères, `billing_cycle` vaut `monthly` ou `yearly` ;
- `unique (user_id, name)` sur les tags : pas deux tags du même nom pour une même personne ;
- `tag_id … on delete set null` : quand on supprime un tag, ses abonnements passent « sans tag » au lieu d'être supprimés.

Le fichier `src/types/database.ts` recopie la forme de ces tables en TypeScript. Ainsi, l'éditeur sait qu'un abonnement a un `price` de type nombre, et signale une faute de frappe dans `biling_cycle`.

### 4.2 Les comptes et la session

Supabase gère aussi les **comptes** (Auth) : inscription, connexion, mot de passe.

Après la connexion, Supabase donne une **session** : un badge d'accès qui prouve qui on est. L'app le garde sur le téléphone (dans AsyncStorage), donc on reste connectée en rouvrant l'app.

**Sans réseau, la session reste.** Supabase renouvelle le badge environ toutes les heures. S'il n'y arrive pas faute de réseau, il garde la session et réessaiera plus tard. Un seul cas demandait de l'aide : l'app ouverte sans réseau avec un badge déjà expiré. Supabase répond alors « pas de session », alors qu'elle est toujours gardée. Orbit affiche « Pas de connexion » au lieu de Connexion, et redemande la session au retour du réseau (6.1, doc 18).

Le prénom, le nom et le budget ne sont pas dans une table. Ils sont rangés dans la fiche du compte, dans un champ libre nommé **`user_metadata`**. On les lit avec `useProfile()` et on les change avec `updateProfile()` (partie 6.8).

### 4.3 La sécurité : RLS

Toutes les personnes inscrites partagent les mêmes tables. Qu'est-ce qui empêche quelqu'un de lire les abonnements des autres ?

La **RLS** (Row Level Security, sécurité ligne par ligne). Analogie : un casier de vestiaire. Chaque ligne porte le nom de sa propriétaire (`user_id`). La base n'ouvre que les casiers à ton nom.

```sql
create policy "Lire ses abonnements" on public.subscriptions
for select to authenticated
using ((select auth.uid()) = user_id);
```

« Pour lire (`select`) dans `subscriptions`, une personne connectée ne voit que les lignes dont `user_id` est son propre identifiant (`auth.uid()`). » Il y a une règle pareille pour créer, modifier et supprimer, sur les deux tables.

Conséquence pratique : dans l'app, `fetchSubscriptions()` demande simplement « tous les abonnements ». La base ne renvoie que les tiens. L'app n'a pas à filtrer.

### 4.4 Parler à Supabase depuis l'app

Le fichier `src/lib/supabase.ts` crée une seule fois le **client** : l'objet `supabase` qui sait joindre le serveur. Il lit l'adresse et la clé dans `orbit/.env`, qui n'est jamais envoyé sur GitHub.

Une **requête** s'écrit comme une phrase, maillon par maillon :

```ts
// lib/subscriptions.ts
const { data, error } = await supabase
  .from('subscriptions')            // dans la table subscriptions
  .select(SELECT_WITH_TAG)          // lis ces colonnes
  .eq('id', id)                     // où id est égal à celui-ci
  .maybeSingle();                   // une ligne, ou rien
```

La réponse contient toujours deux champs : `data` (le résultat) et `error` (le problème, ou `null`). Chaque fonction de `lib/` vérifie `error` et lance une alarme avec un message en français si besoin.

**Sans réseau**, une lecture (`select`) n'échoue pas tout de suite : `supabase-js` réessaie 3 fois, après 1 s, 2 s, puis 4 s. Une écriture (`insert`, `update`, `delete`) n'est pas réessayée. L'écran n'attend pas ces 7 secondes : il affiche « Pas de connexion » dès que le téléphone signale la coupure (6.12).

`SELECT_WITH_TAG` vaut `'*, tag:tags(id, name, color)'` : « toutes les colonnes, plus le tag relié, rangé dans un champ `tag` ». En une seule requête, chaque abonnement arrive avec le nom et la couleur de son tag.

### 4.5 Le code qui tourne chez Supabase : l'Edge Function

L'app n'a que la **clé publique** (`sb_publishable_…`), qui ne permet que ce que la RLS autorise. Certaines actions demandent la **clé secrète** (`sb_secret_…`), qui passe au-dessus de la RLS. Supprimer un compte en fait partie. Cette clé ne doit jamais être dans l'app : n'importe qui pourrait la sortir de l'app.

Une **Edge Function** est un petit programme qui tourne **sur les serveurs de Supabase**. Supabase lui donne d'office la clé secrète. L'app l'appelle par son nom, comme on sonne à un guichet ; l'employé derrière garde le passe-partout et lit ta carte (le jeton de session) avant d'agir.

Orbit en a une, `delete-account`, rangée dans `orbit/supabase/functions/delete-account/index.ts` et déployée depuis le site de Supabase (doc 17) :

```ts
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') return Response.json({ error: 'method_not_allowed' }, { status: 405 });
    if (!ctx.userClaims) return Response.json({ error: 'unauthorized' }, { status: 401 });

    const { error } = await ctx.supabaseAdmin.auth.admin.deleteUser(ctx.userClaims.id);
```

- `withSupabase({ auth: 'user' }, …)` vérifie la signature du jeton avant de lancer le code ; sans jeton valide, la réponse est `401`.
- `ctx.userClaims.id` : l'identifiant **lu dans le jeton**. La fonction ne lit jamais ce que l'app envoie : on ne peut supprimer que son propre compte.
- `ctx.supabaseAdmin` : le client muni de la clé secrète, qui reste sur le serveur.

Ce code tourne avec **Deno**, pas dans l'app : il est exclu de `tsc` dans `orbit/tsconfig.json`.

---

## Partie 5 — La carte du projet

### 5.1 Les dossiers de `orbit/src/`

Le code est rangé en **couches**. Chaque couche a un rôle, et ne parle qu'à celle d'en dessous :

```
Écran (app/)            ce qu'on voit, et ce qui se passe quand on touche
   ↓ utilise
Composants (components/) briques d'interface réutilisables
Hooks (hooks/)           mémoire et données partagées entre écrans
   ↓ utilisent
Logique (lib/)           calculs purs, validations, requêtes Supabase
   ↓
Supabase (le serveur)
```

| Dossier | Contient | Règle |
| --- | --- | --- |
| `app/` | les écrans et leurs cadres | seulement des routes (partie 3.4) |
| `components/` | les briques d'interface | ne parlent pas à Supabase |
| `hooks/` | les hooks maison | |
| `lib/` | calculs, validations, textes des toasts, requêtes | les calculs ne dépendent ni de l'écran ni du serveur, donc se testent seuls |
| `constants/theme.ts` | toutes les couleurs, tailles, polices, durées | seul endroit avec des valeurs visuelles |
| `types/database.ts` | la forme des tables | |

Pourquoi séparer ainsi ? Un calcul comme la prochaine échéance est écrit **une fois** dans `lib/billing.ts`. L'accueil, le détail, les statistiques et les toasts l'utilisent tous. Il est vérifié par des tests sans lancer l'app. Si la règle change, on la change à un seul endroit.

### 5.2 Chaque fichier en une ligne

**Écrans (`app/`)**

| Fichier | Rôle |
| --- | --- |
| `_layout.tsx` | cadre racine : polices, thème, session, splash animé par-dessus (`SplashProvider`), garde connecté / pas connecté ; « Pas de connexion » quand la session ne peut pas être vérifiée sans réseau |
| `sign-in.tsx` | écran Connexion ; après une suppression du compte, l'encadré « Ton compte a été supprimé. » ; `testID` sur les deux champs pour le test Maestro (7.3) |
| `sign-up.tsx` | écran Inscription (prénom, nom, e-mail, mot de passe) |
| `(app)/_layout.tsx` | pile des écrans connectés, `LockProvider`, `ToastProvider`, `RemindersProvider` et `OnboardingProvider` (la présentation) |
| `(app)/(tabs)/_layout.tsx` | les trois onglets, avec la barre `TabBar` |
| `(app)/(tabs)/index.tsx` | Accueil : total, budget, recherche, tags, liste animée (cascade, ajout, suppression, pause), rangée de tags (`TagFilterRow`), gestes, « + » qui tourne de 45° ; état hors-ligne ou erreur, bandeau « Pas de connexion » |
| `(app)/(tabs)/statistics.tsx` | Statistiques : anneau par tag, plus cher, calendrier du mois, économies ; état hors-ligne ou erreur, bandeau |
| `(app)/(tabs)/profile.tsx` | Profil : apparence, infos, budget, rappels (interrupteur et trois moments), sécurité (interrupteur « Verrouiller avec Face ID », texte d'aide propre à iOS ou à Android sans biométrie), données (dont « Revoir la présentation »), déconnexion, « Supprimer mon compte » et sa fenêtre de confirmation |
| `(app)/subscription-form.tsx` | formulaire d'ajout et de modification ; planète dans le bouton pendant l'envoi, coche 400 ms après l'enregistrement ; après le premier ajout, propose les rappels ; un échec d'enregistrement affiche un toast et garde la saisie ; `testID` sur Nom du service et Prix (7.3) |
| `(app)/subscription/[id].tsx` | fiche détail : bandeau, essai, coûts, échéances, ligne « Rappels », actions ; état hors-ligne ou erreur, bandeau « Pas de connexion » |

**Composants (`components/`)**

| Fichier | Rôle |
| --- | --- |
| `app-text.tsx` | texte avec la police et la couleur du thème ; plafond de grossissement par défaut (2, ou 1,75 pour les grands titres) et `MaxTextScale`, le plafond d'une zone entière (9.6) |
| `screen.tsx` | fond d'écran et marges de sécurité |
| `button.tsx` | bouton (principal lime, secondaire, danger) ; option `inRow` pour partager une rangée à parts égales, sans marge (pied de la fiche) ; `status` : planète qui tourne pendant un envoi, coche après un enregistrement |
| `text-field.tsx` | champ de saisie avec titre, erreur, aide, œil pour le mot de passe ; le champ tremble quand une erreur apparaît |
| `search-field.tsx` | barre de recherche de l'accueil |
| `chip.tsx` | puce (filtre de tag, suggestion, choix de tag) ; annoncée comme un bouton sans `selected`, comme un bouton radio avec ; `backgroundFromRow` quand la rangée dessine son fond |
| `segmented-control.tsx` | choix entre deux ou trois options (Mensuel / Annuel, Auto / Clair / Sombre) ; options l'une sous l'autre quand le texte est très agrandi |
| `subscription-icon.tsx` | rond avec le logo du site ou l'initiale |
| `subscription-row.tsx` | une ligne d'abonnement (nom, rappel, prix), lue d'une traite ; le montant passe sous le nom quand le texte est très agrandi ; les badges « Aujourd'hui », « Demain » rebondissent à leur première apparition du jour |
| `swipeable-row.tsx` | la ligne qu'on peut glisser : Pause à gauche, Supprimer à droite ; chaque panneau reste invisible tant que la ligne ne s'écarte pas de son côté (doc 17b) et n'est pas lu par le lecteur d'écran, qui passe par les actions de la ligne ; pas d'aide au geste avec « Réduire les animations » |
| `total-card.tsx` | carte du total mensuel (montant qui défile, plafonné et réduit pour tenir) avec l'anneau et la barre de budget, qui se remplit et passe à l'orange en fondu ; lue en blocs entiers ; anneau sous le total quand le texte est très agrandi |
| `tag-ring.tsx` | l'anneau coloré par tag (dessiné avec react-native-svg), qui se dessine segment après segment à sa première apparition ; textes du centre plafonnés et tenus dans le cercle |
| `tag-sheet.tsx` | feuille « Nouveau tag » / « Modifier le tag », qui monte en ressort et redescend à la fermeture |
| `permission-sheet.tsx` | feuilles « expliquer avant de demander » : « Ne rate plus aucun prélèvement » (rappels) et « Garde tes abonnements pour toi » (verrouillage) ; montent en ressort, redescendent à la fermeture |
| `lock-screen.tsx` | écran « Orbit est verrouillé », avec « Déverrouiller » ; anneau pulsé et ligne de scan autour du cadenas |
| `confirm-dialog.tsx` | fenêtre de confirmation (« Supprimer Netflix ? »), qui apparaît avec un léger zoom ; `aria-modal` (VoiceOver ne lit qu'elle), message qui défile et boutons empilés quand le texte est très agrandi ; `testID` `confirm-dialog-confirm` sur le bouton qui confirme (7.3) |
| `toast.tsx` | le contexte des toasts et leur affichage : monte du bas, s'efface en fondu, barre des 5 secondes, annoncé au lecteur d'écran ; `errorsOnly` pour n'afficher que les erreurs (formulaire) ; `height`, la hauteur du toast affiché, pour placer le « + » au-dessus |
| `onboarding.tsx` | la présentation : écrans à faire glisser, points, parallaxe, boutons, illustrations animées (doc 20) ; seul l'écran affiché est lu ; texte qui défile, sans illustration quand le texte est très agrandi |
| `load-failure.tsx` | `LoadFailure` (« Pas de connexion » ou « Impossible de charger tes abonnements. », avec « Réessayer ») et `OfflineBanner` (le bandeau), lus par VoiceOver et TalkBack dès qu'ils apparaissent |
| `tab-bar.tsx` | la barre d'onglets du bas (`tablist`) ; l'icône de l'onglet choisi rebondit et devient pleine sur iOS ; libellés plafonnés |
| `home-skeleton.tsx` | formes grises pendant le chargement |
| `orbit-illustration.tsx` | dessin de l'état vide ; la planète en fait le tour en 8 s |
| `animated-splash.tsx` | le splash animé : logo, planète qui tourne sur l'anneau, satellite en ellipse, sortie en fondu (F12) |
| `tag-filter-row.tsx` | la rangée des filtres de l'accueil ; le fond foncé du tag actif glisse d'une puce à l'autre |

**Hooks (`hooks/`)**

| Fichier | Rend |
| --- | --- |
| `use-theme.tsx` | les couleurs du thème courant, et la préférence Auto / Clair / Sombre (remise sur Auto après une suppression du compte) |
| `use-session.tsx` | la session (qui est connecté) ; attend le réseau si elle ne peut pas être vérifiée à l'ouverture |
| `use-profile.ts` | prénom, nom, e-mail, date d'inscription, budget |
| `use-subscriptions.ts` | abonnements et tags, rechargés quand il le faut (et au retour du réseau) ; ce que l'écran doit afficher (`view`, `offlineBanner`) |
| `use-network.ts` | `checkOffline` (est-on hors-ligne maintenant ?) et `useOnReconnect` (prévenir au retour du réseau) |
| `use-subscription-actions.ts` | pause, reprise, suppression, exemples, vider la liste, chacun avec son toast ; `failed`, le toast d'échec, qui dit s'il manquait le réseau |
| `use-reminders.tsx` | réglages des rappels, permission, reprogrammation des notifications, feuille d'explication, ouverture d'un écran quand on touche une notification ; `enable`, l'activation appelée aussi par la présentation |
| `use-lock.tsx` | verrouillage : préférence, biométrie disponible, verrouillage au lancement et après 30 s en arrière-plan, Face ID lancé tout seul une fois par verrouillage (après le splash), écran verrouillé ; `enable`, l'activation appelée aussi par la présentation |
| `use-onboarding.tsx` | la présentation : montrée une fois par téléphone, relancée par `replay` depuis le profil ; attend la fin du splash et le déverrouillage ; mène à l'accueil à la fin |
| `use-splash.tsx` | le relais entre le splash natif et le splash animé : sortie à 3,4 s ou dès que l'app est prête, 8 s au plus ; `useSplashPlaying` fait attendre les fenêtres posées par-dessus tout |
| `use-count-up.ts` | un montant qui défile jusqu'à sa valeur (total, statistiques) |
| `use-large-text.ts` | vrai quand le texte du téléphone est agrandi au-delà de la plus grande taille standard d'iOS : les éléments côte à côte passent l'un sous l'autre (9.6) |
| `use-sheet-motion.ts` | une feuille qui monte en ressort et redescend avant de se fermer |
| `use-loop.ts` | une valeur qui va de 0 à 1 en boucle (illustrations, écran verrouillé, planète d'attente) |

**Logique (`lib/`)**

| Fichier | Rôle |
| --- | --- |
| `supabase.ts` | crée le client Supabase |
| `auth.ts` | connexion, inscription, mise à jour du profil, déconnexion (qui efface aussi le verrouillage), suppression du compte (`deleteAccount`), messages d'erreur |
| `subscriptions.ts` | lire, créer, modifier, mettre en pause, supprimer, restaurer des abonnements ; prévenir les écrans |
| `tags.ts` | lire, créer, modifier, supprimer des tags |
| `billing.ts` | tous les calculs d'argent et de dates |
| `statistics.ts` | calculs de l'écran Statistiques |
| `search.ts` | recherche sans tenir compte des accents ni des majuscules, et filtre par tag |
| `validation.ts` | vérification de chaque champ, avec le message d'erreur |
| `toast-messages.ts` | les textes des toasts et des confirmations ; `failureMessage` choisit le toast d'échec avec ou sans réseau |
| `network.ts` | `isOffline` (lire l'état du réseau) et `loadView` (ce que montre un écran de données : chargement, contenu, hors-ligne ou erreur, et le bandeau) |
| `examples.ts` | les 7 abonnements d'exemple et leurs 5 tags |
| `reminders.ts` | calcul des notifications (dates, regroupement, textes, limite de 64), ligne « Rappels » de la fiche, moment de proposer la feuille |
| `notifications.ts` | dialogue avec le téléphone : canal Android, permission, programmation dans une file d'attente |
| `lock.ts` | règle des 30 secondes (`shouldLockOnReturn`) et nom de la préférence du verrouillage |
| `onboarding.ts` | quels écrans de présentation montrer (`onboardingSteps`), jusqu'où on peut glisser (`lastSwipeableIndex`), nom de la préférence « déjà vue » |
| `animations.ts` | les animations d'entrée, de sortie et de déplacement, en fondu avec « Réduire les animations » |

**Hors de `src/` : `orbit/supabase/`**

| Fichier | Rôle |
| --- | --- |
| `schema.sql`, `migration-01.sql` | les tables, leurs règles et la RLS, à exécuter dans le SQL Editor |
| `seed-demo.sql` | les données du compte de démo |
| `functions/delete-account/index.ts` | l'Edge Function qui supprime le compte de la personne qui l'appelle (4.5) |
| `tests/delete-account-test.mjs` | le test à deux comptes de cette fonction, contre le vrai serveur (doc 17) |

**Hors de `src/` : les tests**

| Fichier | Rôle |
| --- | --- |
| `orbit/__tests__/*-test.ts` | tests unitaires des calculs de `lib/`, dont le choix des écrans de la présentation (7.1) |
| `orbit/jest-setup.js` et la clé `jest` de `orbit/package.json` | préparent Reanimated pour Jest, d'après sa doc (7.2) |
| `orbit/__tests__/text-field-test.tsx`, `load-failure-test.tsx`, `accessibility-test.tsx` | tests de composant : un champ affiche son erreur ; l'état hors-ligne et « Réessayer » ; les rôles et états annoncés au lecteur d'écran (7.2) |
| `orbit/.maestro/ajout-abonnement.yaml` | test de bout en bout : connexion, ajout, liste, suppression, piloté par Maestro (7.3) |

**Réglages et fichiers ignorés**

| Fichier | Rôle |
| --- | --- |
| `orbit/app.json` | réglages de l'app : nom, icône (`icon` ; `ios.icon` clair et sombre ; `android.adaptiveIcon` : premier plan, fond `#f5f3ee`, monochrome ; 3.8), plugins, splash natif clair et sombre (`expo-splash-screen`, images `assets/images/splash-icon-light.png` et `-dark.png`) ; pas de `web.output` (la valeur `server` du modèle faisait échouer les builds Release, doc 18) ; identifiants `ios.bundleIdentifier` (`com.its-enoraaa.orbit`) et `android.package` (`com.itsenoraaa.orbit`, sans tiret, interdit sur Android), autorisations d'empreinte Android |
| `orbit/assets/images/` | images gravées au build : icônes (`icon.png`, `icon-dark.png`, `android-icon-foreground.png`, `android-icon-monochrome.png`, `favicon.png`, 3.8) et splash natif (`splash-icon-light.png`, `-dark.png`) |
| `orbit/.gitignore` | fichiers que git ignore dans `orbit/` : `node_modules/`, `.env`, dossiers `ios/` et `android/` régénérés |
| `.gitignore` (racine) | ignore `.idea/`, les réglages personnels d'Android Studio |

---

## Partie 6 — Ce qui se passe quand…

Cette partie suit le chemin du code, fichier après fichier. C'est ce qu'il faut savoir raconter à l'oral.

### 6.1 … on ouvre l'app

1. Le téléphone lance l'app. Expo Router ouvre `app/_layout.tsx`, le cadre racine.
2. Pendant ce temps, le téléphone affiche le **splash natif** : le logo d'Orbit sur le fond du thème du téléphone, réglé dans `app.json`. `SplashScreen.preventAutoHideAsync()` lui demande de rester affiché jusqu'à nouvel ordre.
3. Le cadre empile les contextes, du plus général au plus précis :

```tsx
// app/_layout.tsx
<GestureHandlerRootView style={{ flex: 1 }}>
  <ThemeProvider>
    <SessionProvider>
      <RootNavigator />
    </SessionProvider>
  </ThemeProvider>
</GestureHandlerRootView>
```

   - `GestureHandlerRootView` : demandé par la bibliothèque des gestes, pour le glissement des lignes.
   - `ThemeProvider` : lit la préférence de thème gardée sur le téléphone.
   - `SessionProvider` : demande à Supabase s'il reste une session gardée sur le téléphone.

4. `RootNavigator` attend trois choses : les polices, la session et le thème. Pendant ce temps, le **splash animé** est à l'écran :

```tsx
const fontsReady = fontsLoaded || !!fontsError;
const ready = fontsReady && !isLoading && themeLoaded;

return (
  <SplashProvider ready={ready} fontsLoaded={fontsReady}>
    {ready ? <Screens /> : null}
  </SplashProvider>
);
```

   - `SplashProvider` (`hooks/use-splash.tsx`) dessine le splash animé, identique au splash natif, puis retire ce dernier : on ne voit pas le passage. La planète fait le tour du logo et un satellite tourne en ellipse.
   - Dès que `ready` est vrai, `Screens` dessine les écrans **sous** le splash : la session reprend, les abonnements se chargent.
   - Le splash s'efface à 3,4 s après le démarrage du code, ou plus tard si l'app n'était pas prête, et à 8 s au plus. Les fenêtres posées par-dessus tout (écran verrouillé, présentation, feuille des rappels) attendent sa fin (doc 20, partie 10.3).
   - `fontsError` est accepté pour ne jamais bloquer l'app si une police ne charge pas.

5. `Screens` choisit les écrans permis :

```tsx
<Stack.Protected guard={!!session}>
  <Stack.Screen name="(app)" />
</Stack.Protected>
<Stack.Protected guard={!session}>
  <Stack.Screen name="sign-in" />
  <Stack.Screen name="sign-up" />
</Stack.Protected>
```

   `!!session` transforme la session en vrai / faux : « quelqu'un est connecté ». Connectée, tu arrives sur `(app)`, donc sur l'onglet Abonnements. Sinon, sur Connexion.

   Juste avant, un cas particulier : l'app ouverte **sans réseau** avec un badge de session expiré. Supabase ne peut pas le renouveler et annonce « pas de session ». `SessionProvider` vérifie alors le réseau, et met `waitingForNetwork` à vrai. Le cadre montre l'état hors-ligne au lieu de Connexion :

```tsx
// app/_layout.tsx
if (waitingForNetwork) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      {statusBar}
      <LoadFailure offline onRetry={retrySession} />
    </View>
  );
}
```

   Au retour du réseau (ou au toucher de « Réessayer »), `retrySession` redemande la session à Supabase : si elle revient, l'Accueil ; sinon, Connexion (doc 18, partie 4.7).

6. Côté connecté, `(app)/_layout.tsx` pose d'abord `LockProvider`. Il lit la préférence du verrouillage avant de dessiner quoi que ce soit : s'il est activé, l'écran « Orbit est verrouillé » s'affiche avant l'accueil (6.10).
7. Plus bas, `OnboardingProvider` lit si la présentation a déjà été vue sur ce téléphone. Sinon, elle s'affiche par-dessus l'accueil (6.13).

### 6.2 … on se connecte

1. Sur `sign-in.tsx`, chaque champ garde son texte dans un state (`email`, `password`).
2. « Se connecter » appelle `handleSubmit` :

```tsx
async function handleSubmit() {
  const nextErrors: Errors = { email: validateEmail(email), password: validatePassword(password) };
  setErrors(nextErrors);
  if (nextErrors.email || nextErrors.password) return;

  setSubmitting(true);
  const failure = await signIn(email.trim(), password);
  if (failure) setErrors({ [failure.field]: failure.message });
  setSubmitting(false);
}
```

   - D'abord les vérifications locales (`lib/validation.ts`). En cas d'erreur, on s'arrête (`return`) sans déranger le serveur.
   - `setSubmitting(true)` grise le bouton pour éviter un double appui.
   - `signIn` (`lib/auth.ts`) appelle Supabase. Il rend `null` si tout va bien, ou `{ field, message }` : le champ sous lequel afficher l'erreur et le texte.
   - `{ [failure.field]: failure.message }` : les crochets veulent dire « le nom du champ est la valeur de `failure.field` ». Si `field` vaut `'password'`, on obtient `{ password: 'E-mail ou mot de passe incorrect.' }`.

3. Si la connexion réussit, l'écran ne fait **rien d'autre**. Supabase prévient `SessionProvider` qu'une session existe. Le state `session` change, `RootNavigator` est redessiné, le garde ouvre `(app)`. L'écran Connexion disparaît tout seul.

C'est un principe fort de l'app : **les écrans réagissent aux données, ils ne se poussent pas les uns les autres**. La déconnexion marche pareil, dans l'autre sens.

### 6.3 … l'accueil s'affiche

1. `index.tsx` appelle `useSubscriptions()`.
2. Ce hook demande en même temps les abonnements et les tags :

```ts
// hooks/use-subscriptions.ts
const [nextSubscriptions, nextTags] = await Promise.all([fetchSubscriptions(), fetchTags()]);
```

   `Promise.all` lance les deux requêtes ensemble et attend les deux réponses. C'est plus rapide que l'une après l'autre.

3. Le hook dit à l'écran quoi montrer, avec `view` :

```tsx
// app/(app)/(tabs)/index.tsx
{view === 'loading' ? (
  <View style={styles.padded}>
    {header}
    <HomeSkeleton />
  </View>
) : view === 'offline' || view === 'error' ? (
  <View style={styles.padded}>
    {header}
    <LoadFailure offline={view === 'offline'} onRetry={refresh} />
  </View>
) : (
  <Animated.FlatList ...
```

   `'loading'` : les formes grises de `HomeSkeleton`. `'offline'` : « Pas de connexion ». `'error'` : « Impossible de charger tes abonnements. ». Sinon, la liste. Le choix est fait par `loadView` (6.12).
4. Les données arrivent. L'écran calcule, à chaque dessin :

```tsx
const activeTag = tags.find((tag) => tag.id === tagFilter) ?? null;
const visible = filterSubscriptions(sortSubscriptions(subscriptions), activeTag?.id ?? null, query);
```

   - `sortSubscriptions` (`lib/billing.ts`) : actifs par prochaine échéance puis par nom, puis ceux en pause par nom.
   - `filterSubscriptions` (`lib/search.ts`) : garde le tag choisi, puis les noms qui contiennent la recherche.
   - Si le tag choisi a été supprimé entre-temps, `find` ne trouve rien, `activeTag` vaut `null` : on revient à « Tous ».

5. L'écran fabrique la liste à afficher, avec l'intertitre « Abonnements en pause (2) » glissé avant le premier en pause.
6. La `FlatList` dessine :
   - en haut (`ListHeaderComponent`) : la date, le titre, le bandeau « Pas de connexion » s'il le faut (`offlineBanner`), `TotalCard`, le bandeau d'économies, la recherche, les puces de tags ;
   - chaque ligne avec `SwipeableRow`, qui contient `SubscriptionRow` ;
   - si la liste est vide (`ListEmptyComponent`) : selon le cas, « Aucun abonnement pour … », « Aucun abonnement dans Musique », ou l'état vide « Rien en orbite pour l'instant » avec « Essayer avec des exemples ».

**Important : le total ignore le filtre.** `TotalCard` reçoit `subscriptions` (tous), pas `visible`. Chercher « net » ne change donc pas le total. C'est une règle du cahier des charges.

**Quand l'accueil se recharge-t-il ?** Dans deux cas, tous deux dans `use-subscriptions.ts` :

```ts
useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
useEffect(() => onSubscriptionsChange(refresh), [refresh]);
```

- `useFocusEffect` : chaque fois que l'écran redevient visible (retour du formulaire, changement d'onglet).
- `onSubscriptionsChange` : chaque fois qu'une modification est faite, où que ce soit (partie 6.5).
- `useOnReconnect(refresh)` : quand le réseau revient après une coupure (6.12).

### 6.4 … on calcule une échéance et un total

Tout est dans `lib/billing.ts`, sans écran et sans serveur.

**La prochaine échéance.**

```ts
export function upcomingBillingDates(sub: Schedule, count: number, today: Date = new Date()): Date[] {
  const start = parseISO(sub.start_date);
  const todayStart = startOfDay(today);
  const dateAt = (periods: number) =>
    sub.billing_cycle === 'monthly' ? addMonths(start, periods) : addYears(start, periods);
  let periods = 0;
  while (dateAt(periods) < todayStart) periods += 1;
  return Array.from({ length: count }, (_, index) => dateAt(periods + index));
}
```

1. `parseISO` transforme le texte `'2026-01-31'` de la base en vraie date.
2. `startOfDay(today)` : aujourd'hui à minuit, pour comparer des jours et pas des heures.
3. `dateAt(n)` : la date d'origine plus n mois (ou n ans). On repart **toujours de l'origine**.
4. `while … periods += 1` : « tant que la date est passée, essaie le mois suivant ».
5. On rend les `count` dates suivantes. L'accueil en demande 1 (`nextBillingDate`), la fiche détail 3.

Exemple : Spotify a commencé le 31 janvier 2026. Aujourd'hui, 18 novembre 2026. `dateAt(9)` = 31 octobre, passé. `dateAt(10)` = 30 novembre (novembre n'a pas de 31) : c'est la prochaine échéance. Le mois d'après, `dateAt(11)` = 31 décembre. Si on était reparti du 30 novembre, on serait tombé à tort sur le 30 décembre.

**Le coût mensuel et le total.**

```ts
export function monthlyCost(sub: BillingFields, today: Date = new Date()): number {
  if (sub.is_paused || isInTrial(sub, today)) return 0;
  return sub.billing_cycle === 'monthly' ? sub.price : sub.price / 12;
}

export function monthlyTotal(subs: BillingFields[], today: Date = new Date()): number {
  const cents = subs.reduce((sum, sub) => sum + monthlyCost(sub, today) * 100, 0);
  return Math.round(cents) / 100;
}
```

En pause ou en essai : 0. Mensuel : le prix. Annuel : le prix divisé par 12. Le total additionne en centimes, puis arrondit, parce que les ordinateurs calculent mal les nombres à virgule (0,1 + 0,2 donne 0,30000000000000004).

Exemple : Netflix 13,49 € par mois, iCloud+ 2,99 € par mois, Amazon Prime 69,90 € par an, Salle de sport en pause. Total : 13,49 + 2,99 + 69,90 ÷ 12 (5,825) + 0 = 22,305, arrondi à **22,31 €**.

**Le paramètre `today`.** Chaque calcul reçoit la date du jour, avec une valeur par défaut `new Date()`. Dans l'app, on ne la donne pas. Dans les tests, on donne une date fixe, pour que le résultat ne change pas selon le jour où on lance les tests.

### 6.5 … on ajoute un abonnement

1. Le « + » de l'accueil appelle `router.push('/subscription-form')`. Le formulaire monte par le bas (`presentation: 'modal'` dans `(app)/_layout.tsx`).
2. Chaque champ a son state : `name`, `priceText`, `cycle`, `startDate`, `tagId`, etc.
3. À chaque dessin, le formulaire recalcule les erreurs et la phrase du bas :

```tsx
const nameError = validateSubscriptionName(name);
const priceError = validatePrice(priceText);
const price = parsePrice(priceText);
const totalAfter = monthlyTotal(subscriptions.filter((sub) => sub.id !== id)) + added;
```

   `parsePrice('9,99')` accepte la virgule française et rend `9.99`, ou `null` si ce n'est pas un prix. La phrase « Ton total passera à … » vient de `totalAfterLine`, en orange si le budget est dépassé.

   Les erreurs ne s'affichent qu'après un premier appui sur « Ajouter » (`tried`) ou quand on quitte le champ (`touched`), pour ne pas crier sur un champ qu'on commence à peine à remplir.

4. « Ajouter » appelle `handleSubmit` :

```tsx
const created = await createSubscription(input);
showToast({
  message: addedMessage(created),
  action: { label: 'Annuler', onPress: () => undo(() => deleteSubscription(created.id)) },
});
router.back();
```

   - `createSubscription` (`lib/subscriptions.ts`) envoie la ligne à Supabase et rend la ligne créée, avec son `id`.
   - `showToast` affiche « Netflix ajouté · prochain prélèvement le 30 nov. ». Le bouton « Annuler » supprimera cette ligne précise.
   - `router.back()` ferme le formulaire.
   - En cas d'échec, `catch` remet le bouton en service et appelle `failed(handleSubmit)` : un toast « Ça n'a pas marché, réessaie. » (ou « Pas de connexion… » sans réseau), au-dessus du bouton, avec « Réessayer ». Le formulaire reste ouvert avec la saisie.

5. Comment l'accueil se met-il à jour ? `createSubscription` appelle `notifyChange()` :

```ts
// lib/subscriptions.ts
const listeners = new Set<() => void>();

export function onSubscriptionsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyChange() {
  listeners.forEach((listener) => listener());
}
```

   Analogie : une liste de diffusion. Chaque écran ouvert s'inscrit (`onSubscriptionsChange(refresh)`). Après chaque modification, `notifyChange` appelle tous les inscrits, qui se rechargent. `onSubscriptionsChange` rend la fonction de désinscription. `useEffect` l'appellera quand l'écran disparaît.

   C'est ce qui permet au « Annuler » d'un toast de fonctionner même si l'écran qui a fait l'action est fermé.

### 6.6 … on supprime, puis on annule

1. On glisse une ligne vers la gauche. `SwipeableRow` (bibliothèque Gesture Handler) montre « Supprimer » en rouge. Un appui, ou un glissement complet, appelle `onDelete`.

   Les deux panneaux (« Pause » et « Supprimer ») sont posés en permanence sous la ligne. Tant que la ligne ne bouge pas, ils sont invisibles, sinon Android les laisserait voir en liseré autour d'elle (partie 3.5) :

```tsx
// components/swipeable-row.tsx
function useRevealStyle(translation: SharedValue<number>, side: 'left' | 'right') {
  return useAnimatedStyle(() => ({
    opacity: (side === 'left' ? translation.value > 0 : translation.value < 0) ? 1 : 0,
  }));
}
```

   Ligne fermée : `translation.value` vaut 0, les deux opacités valent 0. Glissée de 30 points vers la gauche : -30, « Supprimer » passe à 1 (partie 3.6).
2. L'accueil ne supprime pas tout de suite. Il retient l'abonnement : `setPendingDelete(item.subscription)`. Comme `pendingDelete` n'est plus `null`, la `Modal` s'ouvre avec `ConfirmDialog` : « Supprimer Netflix ? ».
3. « Supprimer » appelle `remove(pendingDelete)` du hook `useSubscriptionActions` :

```ts
// hooks/use-subscription-actions.ts
await deleteSubscription(sub.id);
// …
showToast({
  message: deletedMessage(sub),
  action: { label: 'Annuler', onPress: () => undo(() => restoreSubscriptions([sub])) },
});
```

   Le hook a gardé l'abonnement complet (`sub`) en mémoire. « Annuler » le réinsère avec **le même identifiant et la même date de création** (`restoreSubscriptions`). Il revient à l'identique.

4. Le toast reste 5 secondes (`motion.toastLife`), avec une barre qui se vide. Un nouveau toast remplace l'ancien.

C'est la double confirmation demandée : une fenêtre avant, un « Annuler » après.

La pause marche sur le même modèle (`togglePause`), sans fenêtre de confirmation. Un essai ne se met pas en pause : la fonction s'arrête tout de suite (`return false`).

### 6.7 … on change de thème

1. Dans le profil, `SegmentedControl` Auto / Clair / Sombre appelle `setPreference('dark')`.
2. `ThemeProvider` (`hooks/use-theme.tsx`) change son state et l'enregistre sur le téléphone avec AsyncStorage, sous la clé `orbit.theme`.
3. Il recalcule le thème :

```ts
const scheme = preference === 'auto' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
const theme = makeTheme(scheme);
```

   En Auto, on suit le téléphone (`useColorScheme()`). Sinon, on prend le choix.

4. Le contexte diffuse le nouveau thème. Tous les composants qui ont appelé `useTheme()` sont redessinés avec les nouvelles couleurs. Rien d'autre à faire.

### 6.8 … on change son prénom ou son budget

1. Dans le profil, on modifie le champ budget puis on le quitte (`onEndEditing`). Il n'y a pas de bouton « Enregistrer ».
2. Le profil vérifie avec `validateBudget` (vide = pas de budget, sinon un montant) puis appelle `updateProfile` (`lib/auth.ts`) :

```ts
await supabase.auth.updateUser({
  data: { first_name: profile.firstName, last_name: profile.lastName, monthly_budget: profile.monthlyBudget },
});
```

3. Supabase enregistre la fiche du compte et renvoie une **session mise à jour**. `SessionProvider` la reçoit, comme à la connexion.
4. `useProfile()` lit la session. Tous les écrans qui l'utilisent sont redessinés : la barre de budget de l'accueil, la phrase du formulaire, la carte du détail.

Même principe qu'en 6.2 et 6.7 : on change la donnée à la source, et l'affichage suit.

### 6.9 … un rappel est programmé, puis touché

1. **À l'ouverture**, `RemindersProvider` (`hooks/use-reminders.tsx`) crée le canal Android, lit les réglages gardés sur le téléphone (clé `orbit.reminders`) et demande au téléphone où en est la permission.
2. **Il reprogramme** : si l'interrupteur est allumé et la permission accordée, il recharge la liste et appelle le calcul.

```tsx
      await scheduleNotifications(planNotifications(await fetchSubscriptions(), settings));
```

3. `planNotifications` (`lib/reminders.ts`) prend chaque abonnement actif, sa prochaine échéance, et recule de 3, 1 ou 0 jour selon les cases cochées, à 9 h 00. Exemple : Netflix le 2 novembre → le 30 octobre et le 1er novembre à 9 h. Les rappels passés sont sautés, les prélèvements du même jour regroupés, les 64 plus proches gardés.
4. `scheduleNotifications` (`lib/notifications.ts`) efface toutes les notifications programmées, puis programme chacune avec un déclencheur « date » :

```ts
        await Notifications.scheduleNotificationAsync({
          content: { title: notification.title, body: notification.body, data: { url: notification.url } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: notification.date, channelId: CHANNEL_ID },
        });
```

5. **Après une modification** (ajout, pause, suppression, « Annuler »…), la liste d'écouteurs `onSubscriptionsChange` (6.5) prévient aussi le fournisseur, qui reprogramme. Au retour dans l'app, `AppState` déclenche la même chose.
6. **Le 1er novembre à 9 h**, le téléphone affiche « Netflix, c'est demain » et « 13,49 € partent demain. Encore temps de le mettre en pause. », même si Orbit est fermée. Les textes sont dans `singleTexts` (`lib/reminders.ts`) ; trois jours avant, le texte donne le jour de la semaine (« prévus lundi ») avec `format(due, 'EEEE', { locale: fr })`.
7. **On la touche** : l'écouteur du fournisseur lit l'adresse rangée dans `data` et ouvre la fiche.

```tsx
      const url = notification.request.content.data?.url;
      if (typeof url === 'string') {
        router.push(url as Href);
        Notifications.clearLastNotificationResponse();
      }
```

   Si l'app était fermée, `getLastNotificationResponse()` retrouve le toucher au démarrage.

**La permission.** La première fois, après l'ajout du premier abonnement (ou en touchant l'interrupteur du profil), la feuille `ReminderSheet` explique l'intérêt des rappels. Seul « Activer les rappels » déclenche la fenêtre système (`requestNotificationPermission`), parce que le téléphone ne la montre qu'une fois. « Plus tard » ferme sans la consommer ; la feuille revient d'elle-même une seule fois, 7 jours après. Si la permission est refusée, le bouton devient « Ouvrir les réglages » (`Linking.openSettings()`), qui ouvre la page d'Orbit dans les Réglages de l'iPhone. Sur le simulateur iOS 27, il ouvre l'accueil des Réglages : la documentation ne le prévoit pas, notre code suit la documentation, on n'y touche pas (doc 17b).

**À la déconnexion**, le fournisseur disparaît avec les écrans connectés et efface toutes les notifications.

### 6.10 … l'app se verrouille, puis se déverrouille

1. **On active.** Profil > « Verrouiller avec Face ID ». La ligne appelle `toggle` de `LockProvider` (`hooks/use-lock.tsx`), qui montre la feuille `LockSheet` « Garde tes abonnements pour toi ». « Activer Face ID » lance Face ID ; seulement s'il réussit, la préférence est notée sur le téléphone (clé `orbit.lock`).

```tsx
  async function accept() {
    setSheetVisible(false);
    if (await authenticate()) save(true);
  }
```

2. **Face ID** : `authenticate` appelle le système, qui affiche sa fenêtre et répond oui ou non. Orbit ne voit ni le visage ni l'empreinte. Après des échecs, le système propose le code du téléphone.

```tsx
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: LOCK_TEXT, cancelLabel: 'Annuler' });
      return result.success;
```

3. **Au lancement**, le fournisseur lit la préférence et vérifie que le téléphone a une biométrie configurée (`hasHardwareAsync`, `isEnrolledAsync`). Les deux vraies : `locked` passe à vrai, et une `Modal` affiche `LockScreen` par-dessus tous les écrans. En même temps, un **drapeau** `promptPending` se lève : « Face ID doit se lancer tout seul ».
   Dès que `locked` passe à vrai, un effet appelle `promptOnce`, qui lance Face ID une seule fois :

```tsx
  const promptOnce = useEffectEvent(() => {
    if (!promptPending.current || authenticating.current || AppState.currentState !== 'active') return;
    promptPending.current = false;
    unlock();
  });
```

   Il ne fait rien si le drapeau est baissé, si une fenêtre Face ID est déjà ouverte, ou si l'app n'est pas encore à l'écran. Le drapeau est baissé **avant** d'ouvrir Face ID. C'est important : la fermeture de la fenêtre Face ID ressemble à un retour au premier plan, et sans le drapeau elle relancerait Face ID en boucle. iOS n'empêche pas lui-même une seconde demande.
4. **En arrière-plan**, l'écouteur `AppState` note l'heure du départ. **Au retour**, la fonction pure `shouldLockOnReturn` (`lib/lock.ts`) dit si plus de 30 secondes se sont écoulées :

```ts
export function shouldLockOnReturn(backgroundAt: number | null, now: number): boolean {
  return backgroundAt !== null && now - backgroundAt > LOCK_AFTER_MS;
}
```

   Exemple : parti à 10 h 00 min 00 s, revenu à 10 h 00 min 45 s : 45 000 millisecondes, plus que 30 000, l'app se verrouille, le drapeau se lève, et Face ID se lance tout seul. L'état « inactive » (centre de notifications) et les changements pendant la fenêtre Face ID sont ignorés.
5. **Si Face ID réussit**, `locked` repasse à faux et la `Modal` disparaît. Les écrans sont restés montés dessous : on retrouve celui où on était. **Après « Annuler » ou un échec**, l'écran reste, sans nouvelle fenêtre : le bouton « Déverrouiller » sert à réessayer.
6. **Sans biométrie configurée**, l'interrupteur du profil est inactif avec « Configure Face ID ou une empreinte dans les réglages du téléphone. » sur l'iPhone, « Configure une empreinte dans les réglages du téléphone. » sur Android, et l'app ne se verrouille pas.
7. **À la déconnexion**, `signOut` (`lib/auth.ts`) efface la préférence : après une nouvelle connexion, le verrouillage est éteint.

### 6.11 … on supprime son compte

1. Profil > « Supprimer mon compte » ouvre la fenêtre « Supprimer ton compte ? ». « Supprimer » appelle `confirmDeleteAccount`, qui grise le bouton et appelle `deleteAccount` (`lib/auth.ts`).
2. **Le serveur.** `deleteAccount` sonne au guichet :

```ts
  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error) throw new Error(DELETE_ACCOUNT_ERROR);
```

   `supabase-js` joint le jeton de la session. L'app n'envoie aucun identifiant. La fonction lit l'identifiant dans le jeton et supprime ce compte ; la base supprime en cascade ses tags et ses abonnements (4.5).
3. **En cas d'échec** (pas de réseau, serveur, fonction introuvable), `throw` arrête tout **avant** de toucher au téléphone. Le Profil attrape l'erreur (`catch`), ferme la fenêtre et affiche le toast « Ton compte n'a pas été supprimé. Vérifie ta connexion, puis réessaie. »
4. **En cas de réussite**, le téléphone est vidé, puis on se déconnecte :

```ts
  await scheduleNotifications([]);
  await clearPreferences().catch(() => {});
  signInNotice = ACCOUNT_DELETED_NOTICE;
  await supabase.auth.signOut({ scope: 'local' });
```

   Une liste vide de rappels annule tous les rappels programmés. `clearPreferences` efface toutes les préférences dont le nom commence par `orbit.` (thème, rappels, verrouillage, aide au geste). `signInNotice` laisse un mot pour Connexion.
5. La déconnexion change la session, et le garde de navigation affiche Connexion (6.2). Connexion lit le mot avec `useState(getSignInNotice)` et affiche « Ton compte a été supprimé. ». Le Profil remet le thème sur Auto (`resetPreference`).

### 6.12 … le réseau coupe

**Un écran se charge sans réseau.** `refresh` (`hooks/use-subscriptions.ts`) envoie la lecture sans vérifier le réseau. Sans réseau, elle échoue après environ 7 secondes de nouvelles tentatives (4.4), mais l'écran n'attend pas : il suit l'avis de `useOnReconnect`, la seule source d'avis sur le réseau. Une seconde vérification, faite par `refresh` lui-même, a contredit la première au retour du Wi-Fi et fait apparaître l'erreur serveur une seconde (doc 18, 4.3).

**Ce que l'écran montre** est décidé par une fonction pure, `loadView` (`lib/network.ts`) :

```ts
export function loadView({ loaded, failed, offline }: LoadStatus): { view: LoadView; banner: boolean } {
  if (loaded) return { view: 'content', banner: offline };
  if (offline) return { view: 'offline', banner: false };
  if (failed) return { view: 'error', banner: false };
  return { view: 'loading', banner: false };
}
```

1. Des données ont déjà été chargées (`loaded`) : on les garde, quoi qu'il arrive. Hors-ligne, on ajoute le bandeau.
2. Pas de données, pas de réseau : « Pas de connexion ».
3. Pas de données, du réseau, mais un échec : c'est le serveur.
4. Sinon : on attend, formes grises.

Exemple : l'Accueil montre 7 abonnements. Le réseau coupe, tu changes d'onglet et reviens. Le rechargement échoue, mais `loaded` est vrai : les 7 abonnements restent, avec le bandeau « Pas de connexion · Tu vois tes dernières données chargées. ».

**Le réseau revient.** `useOnReconnect` (`hooks/use-network.ts`) suit le réseau avec l'écouteur, repose la question toutes les 3 secondes tant qu'on est hors-ligne (3.7), et garde l'état d'avant dans un `useRef` :

```ts
useEffect(() => {
  if (wasOffline.current && !offline) onReconnect();
  wasOffline.current = offline;
}, [offline, onReconnect]);
```

« On était hors-ligne, on ne l'est plus » : il appelle le rechargement de l'écran. Le bandeau disparaît.

**Une action échoue.** Pause, suppression, ajout… : `failed` (`hooks/use-subscription-actions.ts`) demande au téléphone s'il a du réseau, et `failureMessage` choisit le texte : « Pas de connexion · Rien n'a été enregistré, réessaie une fois connecté. » ou « Ça n'a pas marché, réessaie. ». L'écran ne change pas.

**Les lecteurs d'écran.** `LoadFailure` et `OfflineBanner` portent `role="alert"` et appellent `AccessibilityInfo.announceForAccessibility` à leur apparition : `role="alert"` seul ne fait rien lire tout de suite (doc 18).

La fiche détail suit le même chemin, avec sa propre fonction `load`. L'app ne garde aucune donnée sur le téléphone : fermée sans réseau, elle rouvre sur « Pas de connexion ».

### 6.13 … on découvre l'app : la présentation

1. Après l'inscription (ou à la première connexion sur un téléphone), l'app connectée se dessine. La présentation attend la fin du splash et, si le verrouillage est activé, le déverrouillage. `OnboardingProvider` (`hooks/use-onboarding.tsx`) lit la case `orbit.onboardingSeen` dans AsyncStorage. Elle est vide : il ouvre la présentation.
2. Il calcule d'abord la liste des écrans avec une fonction pure, `onboardingSteps` (`lib/onboarding.ts`) :

```ts
const steps: OnboardingStep[] = ['overview', 'savings', 'gestures'];
if (!state.remindersActive) steps.push('reminders');
if (state.lockAvailable && !state.lockEnabled) steps.push('lock');
return steps;
```

   Sans Face ID ni empreinte, pas d'écran 5. Pour « Revoir la présentation », pas d'écran pour une autorisation déjà accordée. La liste est figée à l'ouverture : activer les rappels à l'écran 4 ne la change plus.

3. La présentation est une `Modal` posée par-dessus l'accueil, comme l'écran verrouillé. Dedans, `Onboarding` (`components/onboarding.tsx`) range les écrans dans une `ScrollView` horizontale qui s'arrête page par page (`pagingEnabled`). Une valeur partagée suit le défilement : les points s'allongent et l'illustration glisse moins vite que le texte (parallaxe), en suivant le doigt.
4. On peut glisser jusqu'à l'écran des rappels, pas plus loin : `lastSwipeableIndex` limite les écrans présents dans le défilement. Il faut répondre par un bouton.
5. « Activer les rappels » appelle `enable` de `use-reminders.tsx` : la même fonction que la feuille du profil. La fenêtre du système s'affiche ; quelle que soit la réponse, on passe à la suite. « Plus tard » passe sans rien demander : le système ne demande qu'une fois.
6. « Activer Face ID » appelle `enable` de `use-lock.tsx`, qui rend oui ou non. L'écran affiche « Face ID activé » ou « Tu pourras l'activer depuis le profil », et le bouton devient « C'est parti ».
7. « Passer » ou « C'est parti » appellent `finish` : la `Modal` se ferme, la case reçoit `'true'`, et `router.navigate('/')` ramène à l'onglet Abonnements.
8. Dans le profil, « Revoir la présentation » appelle `replay`, qui refait l'étape 2 et rouvre la `Modal`.

Avec « Réduire les animations », l'écran 3 devient une image fixe, la parallaxe et les boucles s'arrêtent, et « Suivant » change d'écran sans défilement (doc 20).

---

## Partie 7 — Les tests

Orbit a trois sortes de tests, du plus petit au plus grand. Le détail est dans la doc 19.

| Sorte | Vérifie | Outil | Où |
| --- | --- | --- | --- |
| Unitaire | une fonction seule, sans écran | Jest | `orbit/__tests__/*-test.ts` |
| De composant | un morceau d'écran, sans téléphone | Jest + React Native Testing Library | `orbit/__tests__/*-test.tsx` |
| De bout en bout | l'app entière, sur un simulateur, avec le vrai serveur | Maestro | `orbit/.maestro/` |

### 7.1 Les tests unitaires

Ils vérifient les calculs de `lib/` sans lancer l'app. Ils utilisent **Jest** (via `jest-expo`).

```ts
// __tests__/billing-test.ts
it('repart du jour d’origine après un mois court (31 janvier → 31 mars)', () => {
  expect(nextBillingDate(sub({ start_date: '2026-01-31' }), day(2026, 3, 1))).toEqual(day(2026, 3, 31));
});
```

- `it('…', () => { … })` : un test, avec une phrase qui dit ce qu'il vérifie.
- `sub({ start_date: '2026-01-31' })` : un abonnement d'essai fabriqué pour le test, avec des valeurs par défaut (Netflix, 10 €, mensuel) sauf la date donnée.
- `day(2026, 3, 1)` : la date du jour imposée, le 1er mars 2026. Elle est fixe, donc le test donne le même résultat demain.
- `expect(A).toEqual(B)` : « je m'attends à ce que A soit égal à B ». Sinon, le test échoue et dit pourquoi.

Il y en a 155, dans 12 fichiers (`onboarding-test.ts` vérifie le choix des écrans de la présentation, `reminders-test.ts` les dates, les textes et le regroupement des notifications, `lock-test.ts` la règle des 30 secondes du verrouillage, `delete-account-test.ts` la suppression du compte, `network-test.ts` la différence entre hors-ligne et erreur serveur).

`delete-account-test.ts` remplace Supabase, les notifications et le carnet du téléphone par des **doublures** (`jest.mock`) : de fausses versions dont le test choisit les réponses. On vérifie ainsi, sans réseau, qu'un échec du serveur ne touche à rien sur le téléphone.

Un autre test, `orbit/supabase/tests/delete-account-test.mjs`, parle au vrai serveur : il crée deux comptes jetables et vérifie que A ne peut pas supprimer B. Il se lance avec `node --env-file=.env supabase/tests/delete-account-test.mjs` (doc 17).

### 7.2 Les tests de composant

Ils affichent un vrai composant d'Orbit dans un écran **en mémoire** (le *test renderer* : rien n'est dessiné, on obtient un arbre de boîtes et de textes), puis cherchent les éléments comme le ferait une personne. Outil : **React Native Testing Library**.

```tsx
// __tests__/load-failure-test.tsx
const onRetry = jest.fn();
const user = userEvent.setup();
await render(<LoadFailure offline onRetry={onRetry} />, { wrapper: ThemeProvider });

expect(screen.getByText('Pas de connexion')).toBeOnTheScreen();
expect(screen.queryByText('Impossible de charger tes abonnements.')).not.toBeOnTheScreen();

await user.press(screen.getByRole('button', { name: 'Réessayer' }));
expect(onRetry).toHaveBeenCalledTimes(1);
```

- `jest.fn()` : une fonction espion, qui ne fait rien mais note chaque appel.
- `userEvent.setup()` : un doigt simulé.
- `await render(…, { wrapper: ThemeProvider })` : affiche le composant à l'intérieur du thème, comme dans l'app. `await` : l'affichage de React 19 se fait en plusieurs temps.
- `getByText` cherche un texte et échoue s'il manque ; `queryByText` rend « rien » s'il manque, pour vérifier une absence avec `not`.
- `getByRole('button', { name: 'Réessayer' })` : cherche un bouton par son nom, comme VoiceOver le voit.
- `toHaveBeenCalledTimes(1)` : le rechargement a été demandé une fois.

Le second fichier, `text-field-test.tsx`, vérifie que `TextField` affiche son aide, puis le message d'erreur à la place de l'aide. Le troisième, `accessibility-test.tsx`, vérifie ce que reçoit le lecteur d'écran : une puce d'action est un bouton, une puce de choix un bouton radio coché ou non, et le choix du thème annonce l'option cochée (9.2). Les trois fichiers remplacent AsyncStorage par sa doublure, parce que le `ThemeProvider` y lit le thème.

Le champ et le bouton utilisent Reanimated, qui est surtout du code natif, absent de Jest. D'après la doc « Testing with Jest » de Reanimated, `package.json` donne à Jest un *resolver* qui charge la version web de Reanimated, et `jest-setup.js` appelle `setUpTests()` pour préparer son horloge simulée (doc 20, partie 10.8).

### 7.3 Le test de bout en bout

**Maestro**, un programme du Mac, lit le scénario `orbit/.maestro/ajout-abonnement.yaml` et pilote l'app sur un simulateur : il touche, tape, et lit l'écran par les textes et les libellés d'accessibilité. Le scénario se déconnecte si besoin, se connecte avec un **compte de test dédié**, ajoute « Test Maestro » à 5 €, vérifie la ligne de la liste, puis le supprime.

```yaml
- tapOn:
    id: "sign-in-email"
- inputText: ${EMAIL}
```

- `tapOn` avec `id` : touche l'élément qui porte ce `testID`, une étiquette invisible posée dans le code.
- `${EMAIL}` : un trou rempli au lancement (`maestro test -e EMAIL=…`). Aucun mot de passe n'est dans le dépôt.

Cinq `testID` existent, là où le texte est ambigu : les champs E-mail, Mot de passe, Nom du service et Prix (le titre au-dessus porte le même texte que le champ), et le bouton de `ConfirmDialog` (le « Supprimer » de la fiche reste présent derrière la fenêtre). Lancement et pièges : doc 19, parties 7 et 8.

Le scénario est passé en entier sur l'émulateur Android et sur le simulateur iOS. Sur iOS, il ferme d'abord la fenêtre système « Enregistrer le mot de passe ? » qui apparaît après la connexion.

### 7.4 Les commandes

Depuis `orbit/` :

| Commande | Vérifie |
| --- | --- |
| `npx tsc --noEmit` | les types : pas de faute de champ ni de valeur du mauvais type |
| `npx expo lint` | les règles de style de code et les erreurs fréquentes de React |
| `npm test` | les calculs et les composants : 159 tests dans 14 fichiers |
| `maestro test -e APP_ID=… -e EMAIL=… -e PASSWORD=… .maestro/ajout-abonnement.yaml` | le parcours complet, sur le simulateur ou l'émulateur, avec Metro lancé (doc 19, partie 8) |

Les trois premières sont faites à chaque étape. La dernière demande un simulateur et le compte de test.

---

## Partie 8 — Lexique

| Mot | Définition courte |
| --- | --- |
| Accessibilité | faire qu'une app marche aussi pour qui voit mal, grossit le texte, ou que les mouvements gênent (partie 9) |
| Lecteur d'écran (VoiceOver, TalkBack) | programme du téléphone qui lit l'écran à voix haute ; VoiceOver sur iPhone, TalkBack sur Android (9.1) |
| Rôle (`role`) | ce qu'est un élément pour le lecteur d'écran : bouton, lien, titre, interrupteur, case à cocher, bouton radio, onglet (9.2) |
| Libellé (`aria-label`) | phrase lue à la place du contenu d'un élément (9.2) |
| État (`aria-checked`, `aria-selected`, `aria-disabled`) | coché, sélectionné, désactivé : annoncé après le rôle (9.2) |
| `accessible` | regroupe une boîte et tout ce qu'elle contient en un seul élément lu d'une traite (9.3) |
| `aria-hidden` | cache un élément, et ce qu'il contient, au lecteur d'écran ; il reste dessiné (9.4) |
| `aria-modal` | iOS : VoiceOver ne lit que cette fenêtre, pas l'écran dessous (9.4) |
| Action d'accessibilité (`accessibilityActions`) | action proposée par le lecteur d'écran à la place d'un geste : « Supprimer », « Mettre en pause » (9.5) |
| `fontScale` | facteur de grossissement du texte choisi dans les réglages : 1 par défaut, 1,353 au maximum standard d'iOS, 3,571 au maximum (9.6) |
| `maxFontSizeMultiplier` | plafond de grossissement d'un texte (9.6) |
| `adjustsFontSizeToFit` | le texte se réduit pour tenir sur sa ligne au lieu d'être coupé par « … » (9.6) |
| `useWindowDimensions` | hook qui donne la taille de l'écran et `fontScale`, et redessine quand ils changent (9.6) |
| Contraste | écart de luminosité entre un texte et son fond ; au moins 4,5:1 pour du texte (9.8) |
| `hitSlop` | marge invisible qui agrandit la zone qu'on peut toucher autour d'un bouton (9.9) |
| Arrière-plan / premier plan | l'app est cachée mais encore en mémoire / l'app est à l'écran (6.10) |
| AsyncStorage | petite mémoire sur le téléphone, qui survit à la fermeture de l'app (thème, session, aide au geste vue, rappels, verrouillage) |
| Annonce (`announceForAccessibility`) | phrase lue tout de suite par VoiceOver ou TalkBack ; utilisée par les toasts et l'état hors-ligne (6.12) |
| `async` / `await` | une fonction qui attend une réponse ; `await` marque l'attente (1.9) |
| `AppState` | dit si l'app est au premier plan ou en arrière-plan ; sert à reprogrammer au retour (6.9) et à verrouiller après 30 s (6.10) |
| Authentification locale | vérification faite par le téléphone lui-même (Face ID, empreinte, code), sans serveur (6.10) |
| Biométrie | reconnaître quelqu'un à son visage ou à son empreinte ; l'app ne reçoit que oui ou non (6.10) |
| Bandeau hors-ligne | bande orangée sous le titre, quand le réseau coupe alors que des données sont affichées (6.12) |
| Bibliothèque | code écrit par d'autres, installé dans `node_modules/` |
| Cascade (`on delete cascade`) | quand une ligne disparaît, la base supprime d'elle-même les lignes qui pointent vers elle ; les tags et abonnements partent avec le compte (4.5) |
| Clé publique / clé secrète | la clé de l'app, limitée par la RLS / la clé du serveur, qui passe au-dessus de la RLS et ne quitte jamais Supabase (4.5) |
| Code HTTP | nombre en tête d'une réponse du serveur : 200 réussi, 401 inconnu, 404 introuvable, 500 erreur du serveur (doc 17) |
| Build de développement | vraie app Orbit compilée sur le Mac, qui remplace Expo Go (3.3) |
| Code de secours | code du téléphone, proposé par le système quand Face ID échoue (6.10) |
| Canal de notification | catégorie de notifications sur Android, réglable à part : « Rappels de prélèvement » (6.9) |
| Client Supabase | l'objet `supabase` qui sait joindre le serveur (4.4) |
| Composant | fonction qui rend un morceau d'interface (2.1) |
| Contexte / Provider | valeur diffusée à tous les composants placés dedans (2.8) |
| Déclencheur (trigger) | ce qui décide quand une notification part ; ici une date (6.9) |
| Déstructuration | sortir des champs d'un objet : `const { colors } = …` (1.7) |
| Drapeau | petite mémoire oui/non qui dit si quelque chose reste à faire ; ici, lancer Face ID une seule fois (6.10) |
| Doublure (`jest.mock`) | fausse version d'un fichier ou d'un service, utilisée par un test à la place du vrai (partie 7) |
| Écouteur (listener) | code confié au système pour être prévenu d'un changement (réseau, session, notification) (3.7) |
| Edge Function | petit programme qui tourne sur les serveurs de Supabase et peut utiliser la clé secrète ; Orbit en a une, `delete-account` (4.5) |
| Effet (`useEffect`) | action lancée après l'affichage (2.6) |
| État hors-ligne | « Pas de connexion » à la place des données, distinct de l'erreur serveur (6.12) |
| `expo-network` | module qui dit si le téléphone a du réseau et prévient quand ça change (3.7) |
| Expo Router | navigation fabriquée à partir des fichiers de `app/` (3.4) |
| Flexbox | façon de ranger les éléments en ligne ou en colonne (3.2) |
| `flexShrink` | autorise un élément d'une rangée à rétrécir ; un texte passe alors à la ligne au lieu de déborder (ligne « Rappels » de la fiche) |
| Fonction fléchée | fonction courte : `(x) => …` (1.3) |
| Fil d'interface | partie de l'app qui dessine l'écran et suit le doigt, séparée du reste pour rester fluide (3.6) |
| Fonction espion (`jest.fn()`) | fausse fonction qui ne fait rien mais note chaque appel (7.2) |
| Fonction pure | fonction qui rend toujours le même résultat pour les mêmes ingrédients, sans rien toucher d'autre ; tous les calculs de `billing.ts` |
| Groupe `( )` | dossier de routes qui n'apparaît pas dans l'adresse (3.4) |
| Horodatage (`Date.now()`) | l'instant présent en millisecondes, pratique pour mesurer une durée (6.10) |
| Hook | fonction `use…` qui donne mémoire, effets ou données à un composant (2.7) |
| APK | fichier d'installation d'une app Android, qu'on peut envoyer et installer sans le Play Store (3.9) |
| Build Release | app compilée avec son code JavaScript embarqué, qui marche sans Metro ; c'est ce que reçoit un utilisateur (3.9) |
| EAS Build | service en ligne d'Expo qui fabrique l'app sur ses serveurs ; non utilisé (3.9) |
| Icône adaptative | icône Android en deux couches, premier plan et fond, que chaque marque découpe à sa forme ; le logo tient dans la zone de sécurité centrale (3.8) |
| Icône monochrome | version d'une couleur du logo, teintée par Android 13 et plus quand les icônes à thème sont activées (3.8) |
| Jeton de session (JWT) | preuve d'identité signée par Supabase, jointe à chaque appel ; la signature empêche de la modifier (4.5) |
| `.gitignore` | liste des fichiers et dossiers que git ne doit pas proposer au commit (partie 5) |
| Personal Team, profil d'approvisionnement | équipe Apple gratuite de Xcode ; le profil autorise l'app sur tes appareils pendant 7 jours (3.9) |
| JSX | balises d'interface dans le code (2.2) |
| `_layout.tsx` | cadre des écrans d'un dossier (3.4) |
| Liste de diffusion (listeners) | écrans inscrits pour être prévenus d'une modification (6.5) |
| Maestro | outil du Mac qui pilote l'app sur un simulateur en suivant un scénario (7.3) |
| Modal | fenêtre posée par-dessus l'écran |
| Module natif | code iOS ou Android appelé depuis JavaScript ; demande un build de développement (3.3) |
| Opacité | à quel point un élément est visible : 1 entièrement, 0 invisible (mais il garde sa place) |
| Nouvelle tentative (retry) | `supabase-js` relance seul une lecture ratée, 3 fois en 7 s environ (4.4) |
| Notification locale | message programmé par l'app elle-même sur le téléphone, sans serveur (6.9) |
| Permission | accord du téléphone pour une fonction sensible ; le système ne la demande qu'une fois (6.9) |
| `Platform.OS` | dit sur quel système tourne l'app : `'ios'` ou `'android'` (3.5) |
| Plugin de configuration | réglage dans `app.json` qui prépare les fichiers iOS et Android au build (3.3) |
| Promesse (`Promise`) | résultat qui arrivera plus tard (1.9) |
| Props | réglages donnés à un composant (2.3) |
| Redessiner (re-render) | React relance la fonction du composant quand son state change (2.5) |
| React Native Testing Library | bibliothèque des tests de composant : `render`, `screen`, `getByText`, `getByRole` (7.2) |
| Requête | question envoyée à la base (4.4) ; dans un test de composant, recherche d'un élément (`getByText`, 7.2) |
| Scénario (flow) | liste d'étapes que Maestro exécute dans l'app (7.3) |
| RLS | règles de la base : chacune ne voit que ses lignes (4.3) |
| Session | badge d'accès donné après la connexion (4.2) |
| Stack / Tabs | pile d'écrans / onglets (3.4) |
| State (`useState`) | mémoire d'un composant ; la changer redessine (2.4) |
| Table, ligne, colonne | organisation de la base de données (4.1) |
| Toast | bandeau temporaire en bas de l'écran, avec parfois « Annuler » |
| `useAnimatedStyle` | style recalculé à chaque image à partir de valeurs partagées (3.6) |
| Valeur partagée (`SharedValue`) | nombre lu et modifié à chaque image par le fil d'interface, pour les gestes et les animations (3.6) |
| Type | description de la forme d'une valeur (1.4) |
| Onboarding (présentation) | les écrans qui expliquent l'app à sa première ouverture (6.13) |
| Splash natif / splash animé | image fixe affichée par le téléphone pendant le démarrage, réglée dans `app.json` / écran identique de notre code, qui prend le relais et s'anime (6.1) |
| Ressort (`withSpring`) | mouvement qui dépasse un peu sa cible puis revient (3.6) |
| `requestAnimationFrame` | appelle une fonction juste avant la prochaine image de l'écran ; sert à faire défiler un nombre (3.6) |
| Parallaxe | deux couches qui glissent à des vitesses différentes, pour donner de la profondeur (6.13) |
| `entering` / `exiting` | comment un `Animated.View` apparaît la première fois / disparaît quand on le retire (3.6) |
| `LinearTransition` | un élément qui change de place glisse jusqu'à la nouvelle au lieu d'y sauter (3.6) |
| `interpolate` | règle de trois automatique entre une valeur et une autre (3.6) |
| `withRepeat` / `withSequence` | rejouer une animation sans fin / en enchaîner plusieurs (3.6) |
| « Réduire les animations » (`useReducedMotion`) | réglage d'accessibilité du téléphone ; Orbit remplace alors les mouvements par des fondus (3.6) |
| Test unitaire / de composant / de bout en bout | vérifie une fonction seule / un morceau d'écran sans téléphone / l'app entière sur un simulateur (partie 7) |
| `testID` | étiquette invisible posée sur un élément, pour que les outils de test le trouvent (7.3) |
| Test renderer | moteur qui affiche les composants en mémoire, sans téléphone, pour les tests de composant (7.2) |
| `userEvent` | doigt simulé des tests de composant : touche, tape (7.2) |
| YAML | format de fichier texte en listes indentées ; celui des scénarios Maestro (7.3) |
| `useEffectEvent` | fonction appelée depuis un effet, qui lit toujours les dernières valeurs (2.7, 6.10) |
| `useRef` | mémoire qui ne redessine pas quand elle change ; lue avec `.current` (2.7) |
| `user_metadata` | champ libre de la fiche du compte : prénom, nom, budget (4.2) |

---

## Partie 9 — L'accessibilité

L'accessibilité, c'est faire qu'Orbit marche aussi pour une personne qui ne voit pas l'écran, qui grossit le texte, que les mouvements gênent, ou qui distingue mal les couleurs. Le tableau complet, fichier par fichier, est dans `docs/21-audit.md`, partie 3. Ici, chaque technique est expliquée une fois, avec un extrait du vrai code et la phrase à dire à l'oral.

### 9.1 Le lecteur d'écran

Un lecteur d'écran lit l'écran à voix haute. Sur iPhone, c'est **VoiceOver** ; sur Android, **TalkBack**. La personne ne touche plus les boutons directement : elle fait glisser un doigt pour passer d'un élément à l'autre, le téléphone lit chacun, et deux touchers activent l'élément entouré.

Analogie : une visite guidée. Le guide (le lecteur d'écran) ne peut présenter que ce qu'on lui a décrit. Notre travail, c'est la description : ce qu'est chaque chose, son nom, son état, et dans quel ordre la présenter.

> À l'oral : « Avec VoiceOver ou TalkBack, on parcourt l'écran élément par élément. Pour chaque élément touchable, on donne un rôle, un nom et un état. »

### 9.2 Rôle, nom, état

Trois informations par élément touchable :

- le **rôle** (`role`) : bouton, lien, interrupteur, case à cocher, bouton radio, onglet, titre ;
- le **nom** (`aria-label`), quand le texte affiché ne suffit pas, par exemple pour une icône seule ;
- l'**état** : coché (`aria-checked`), sélectionné (`aria-selected`), désactivé (`aria-disabled`).

Le bouton « + » de l'accueil n'affiche qu'une icône. Sans nom, VoiceOver ne saurait pas quoi dire :

```tsx
// app/(app)/(tabs)/index.tsx
      <Pressable
        role="button"
        aria-label="Ajouter un abonnement"
        onPress={openForm}
```

- `role="button"` : c'est un bouton. VoiceOver dit « Ajouter un abonnement, bouton ».
- `aria-label="…"` : le nom lu.

Une puce peut être un choix (« Streaming » dans les filtres) ou une action (« Netflix » des Populaires, qui remplit le formulaire). Elle s'annonce selon le cas :

```tsx
// components/chip.tsx
      role={selected === undefined ? 'button' : 'radio'}
      aria-checked={selected}
```

- `selected === undefined` : on n'a pas dit si la puce est choisie, donc ce n'est pas un choix. `===` compare ; `undefined` veut dire « pas de valeur ».
- `? 'button' : 'radio'` : si oui, un bouton ; sinon, un bouton radio, c'est-à-dire un choix parmi plusieurs.
- `aria-checked={selected}` : « coché » ou « non coché ».

La barre d'onglets porte `role="tablist"`, et chaque onglet `role="tab"` avec `aria-selected` : le lecteur d'écran sait que ce sont des onglets et lequel est ouvert. Les titres portent `role="heading"` : avec le rotor de VoiceOver, on saute de titre en titre, comme avec la table des matières d'un livre.

> À l'oral : « Chaque élément touchable a un rôle, un nom et un état. Une puce de filtre est un bouton radio coché ou non ; une puce qui fait une action est un bouton. C'est vérifié par un test de composant qui cherche les éléments par leur rôle, comme le lecteur d'écran. »

### 9.3 Lire d'une traite

Par défaut, chaque texte est une étape du parcours. La carte du total demandait plusieurs arrêts : « Total mensuel », « 67,58 € », « soit 810,96 € par an ». On regroupe une boîte en un seul élément avec `accessible`, et on lui donne une phrase :

```tsx
// components/total-card.tsx
  const totalLabel = `Total mensuel : ${formatEuro(total)}, ${count === 0 ? 'aucun abonnement suivi' : `soit ${formatEuro(total * 12)} par an`}`;
```

```tsx
// components/total-card.tsx
        <View accessible aria-label={totalLabel} style={[styles.totalColumn, large && styles.totalStacked]}>
```

- `` `…${…}…` `` : un texte avec des valeurs insérées (1.5).
- `accessible` : la boîte et tout ce qu'elle contient deviennent un seul élément.
- La phrase utilise le montant final. Le montant affiché défile de 0 à sa valeur (étape 20) : sans ça, le lecteur d'écran aurait pu lire un montant en plein défilement.

Même principe pour chaque ligne d'abonnement : « Netflix, 13,49 € par mois, prélevé demain ». Cette phrase vient d'une fonction pure, `spokenLabel`, couverte par les tests (6.3).

> À l'oral : « Un bloc d'information est lu d'une traite. La ligne d'abonnement donne le nom, le prix et l'échéance en une phrase, calculée par une fonction testée. »

### 9.4 Cacher ce qui ne doit pas être lu

Certaines choses sont dessinées mais ne doivent pas être lues : un dessin décoratif, un panneau invisible, l'écran caché sous une fenêtre. `aria-hidden` les cache au lecteur d'écran, avec tout ce qu'elles contiennent.

```tsx
// components/swipeable-row.tsx
    // aria-hidden : invisible tant que la ligne est fermée, le panneau n'est pas lu ; les lecteurs d'écran
    // passent par les actions de la ligne (« Mettre en pause », « Supprimer »).
    <AnimatedPressable aria-hidden onPress={onPress} style={[styles.action, { backgroundColor: colors.lime }, revealStyle]}>
```

Les panneaux « Pause » et « Supprimer » sont posés sous chaque ligne, même fermée. Sans `aria-hidden`, VoiceOver lisait deux boutons invisibles autour de chaque abonnement.

Dans la présentation, les écrans sont posés côte à côte ; seul celui affiché est lu :

```tsx
// components/onboarding.tsx
              aria-hidden={pageIndex !== index}
```

`!==` veut dire « différent de » : tous les écrans sauf le courant sont cachés.

Pour une fenêtre de confirmation, on veut l'inverse : ne lire **qu'elle**. Sur iOS, `aria-modal` le dit à VoiceOver ; la `Modal` de React Native isole la fenêtre sur les deux systèmes.

```tsx
// components/confirm-dialog.tsx
    // aria-modal (iOS) : VoiceOver ne lit que la fenêtre, pas l'écran posé dessous.
    <View aria-modal style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: colors.scrim }]}>
```

> À l'oral : « Ce qui est décoratif ou invisible est caché au lecteur d'écran. Une fenêtre de confirmation isole la lecture : on ne peut pas lire par erreur l'écran qu'elle recouvre. »

### 9.5 Un équivalent à chaque geste

Glisser une ligne est impossible avec VoiceOver : le doigt sert à se déplacer. Chaque ligne propose donc des **actions** :

```tsx
// components/swipeable-row.tsx
        accessibilityActions={[
          ...(canPause ? [{ name: 'pause', label: paused ? 'Reprendre' : 'Mettre en pause' }] : []),
          { name: 'delete', label: 'Supprimer' },
        ]}
        onAccessibilityAction={(name) => {
          if (name === 'pause') onTogglePause();
          if (name === 'delete') onDelete();
        }}
```

- `accessibilityActions` : la liste des actions. `name` est le nom interne, `label` le texte lu.
- `...( … )` : ajoute l'action de pause seulement si la ligne peut être mise en pause (pas un essai).
- `onAccessibilityAction` : ce qui se passe quand la personne choisit une action. Ce sont les mêmes fonctions que le geste.

Sur iPhone, on parcourt les actions en glissant un doigt vers le haut ou le bas sur la ligne. L'appui long sur un tag a de même son action « Modifier le tag ». La fiche détail a aussi des boutons « Mettre en pause » et « Supprimer ».

> À l'oral : « Chaque geste a un équivalent sans geste : une action du lecteur d'écran, et un bouton dans la fiche détail. Les deux appellent la même fonction que le geste. »

### 9.6 Le texte agrandi

Dans les réglages du téléphone, on peut grossir le texte de toutes les apps. React Native donne ce réglage dans `fontScale`, un nombre qui multiplie chaque taille : 1 par défaut, **1,353** à la plus grande taille standard d'iOS, jusqu'à **3,571** avec les tailles « Accessibilité », 2 au plus sur Android.

La règle d'Orbit :

1. Jusqu'à 1,353, l'écran reste celui de la maquette.
2. Au-delà, les éléments posés côte à côte passent l'un sous l'autre.
3. Aucun texte ne grossit au point qu'un mot dépasse l'écran : plafond à 2 pour le texte, 1,75 pour les grands titres.
4. Les gros chiffres posés dans une forme fixe (total, anneaux, calendrier, initiales) s'arrêtent à 1,353.

Le seuil est une fonction d'une ligne :

```ts
// hooks/use-large-text.ts
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale > textScale.standardMax;
}
```

- `useWindowDimensions()` donne `fontScale`, et redessine l'écran dès que le réglage change.
- `> textScale.standardMax` : vrai au-delà de 1,353.

Un composant s'en sert ainsi (sélecteur Auto / Clair / Sombre) :

```tsx
// components/segmented-control.tsx
      style={[styles.group, large && styles.stacked, { backgroundColor: colors.surfaceSunken }]}>
```

`large && styles.stacked` : le style « l'un sous l'autre » s'ajoute seulement quand `large` est vrai. Avant, « Sombre » était coupé dans son tiers de ligne.

Le plafond se pose avec `maxFontSizeMultiplier`. Le total combine plafond et réduction :

```tsx
// components/total-card.tsx
          <AppText
            variant="amountHero"
            color={colors.onNight}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={textScale.standardMax}>
```

- `maxFontSizeMultiplier` : 52 points × 1,353 = 70 points au plus.
- `numberOfLines={1}` et `adjustsFontSizeToFit` : si le montant ne tient toujours pas, il se réduit au lieu d'afficher « 9.. ».

`AppText` donne un plafond par défaut à tous les textes :

```tsx
// components/app-text.tsx
  const variantMax = variant === 'titleXl' || variant === 'titleLg' ? textScale.title : textScale.max;
```

`||` veut dire « ou ». Pourquoi ce plafond ? À 3,571, un titre de 28 points mesure 100 points, et « abonnements » ne tenait plus sur l'écran : iOS le coupait en « abonne / ments ». Calcul : le mot fait environ 6,5 fois la taille de la police, l'écran laisse 362 points, donc 55 points au plus. Avec 1,75, le titre mesure 49 points.

Enfin, les hauteurs fixes (`height: 52`) sont devenues des hauteurs minimales (`minHeight: 52`) : un champ grandit avec son texte au lieu de le couper. Et ce qui pouvait dépasser l'écran défile (`ScrollView`) : feuilles, écran verrouillé, présentation, fenêtres.

> À l'oral : « Jusqu'à la plus grande taille de texte standard d'iOS, l'écran reste celui de la maquette. Au-delà, un hook lit le facteur de grossissement et fait passer les éléments l'un sous l'autre. Des plafonds empêchent un mot de dépasser l'écran, et les gros chiffres décoratifs s'arrêtent à la taille standard. »

### 9.7 Réduire les animations

Certaines personnes ont des nausées ou des vertiges face aux mouvements. Le téléphone a une option « Réduire les animations ». Reanimated la lit avec `useReducedMotion()` (3.6) ; Orbit remplace alors les mouvements par des fondus, arrête les boucles, et affiche les montants directement :

```ts
// lib/animations.ts
export function riseIn(reduced: boolean, duration: number, delay = 0, distance: number = motion.riseDistance) {
  if (reduced) return fadeIn(duration);
  return FadeInDown.duration(duration).delay(delay).withInitialValues({ transform: [{ translateY: distance }] });
}
```

- `if (reduced) return fadeIn(duration);` : avec l'option, un simple fondu, sans montée.
- Sinon, fondu et montée de 8 points.

Toutes les animations ont été relues à l'étape 21 : chacune respecte l'option. Deux seulement continuent, parce qu'elles donnent une information sans déplacer d'objet : la barre des 5 secondes du toast, et le passage à l'orange de la barre de budget.

Piège : `useReducedMotion` lit l'option **au lancement**. Après l'avoir changée, il faut fermer et rouvrir l'app.

> À l'oral : « Avec "Réduire les animations", les mouvements deviennent des fondus et les boucles s'arrêtent. Une fonction centrale, `riseIn`, choisit l'un ou l'autre. »

### 9.8 Les contrastes

Le contraste mesure l'écart de luminosité entre un texte et son fond, de 1:1 (identique) à 21:1 (noir sur blanc). Les règles d'accessibilité demandent au moins 4,5:1 pour du texte. Tous les couples texte / fond de `theme.ts` ont été mesurés par un script, en clair et en sombre : **tous passent**. Le plus juste : le rouge des badges « Demain » sur son fond rosé, en clair, à 4,71:1. Le tableau complet est dans la doc 21, partie 6.

> À l'oral : « Tous les couples texte et fond du thème ont été mesurés, en clair et en sombre : tous dépassent 4,5:1. »

### 9.9 Des zones faciles à toucher, et jamais la couleur seule

Chaque élément touchable fait au moins 44 points de côté (`size.touchMin` dans `theme.ts`), la taille d'un doigt. Les puces de filtre font 40 points de haut : une marge invisible, le `hitSlop`, ajoute 2 points en haut et en bas.

```ts
// constants/theme.ts
export const hitSlop = {
  chip: { top: 2, bottom: 2, left: 0, right: 0 }, // puce 40
  chipSmall: { top: 4, bottom: 4, left: 2, right: 2 }, // puce 36
} as const;
```

Et l'information n'est jamais portée par la couleur seule. Le rappel orange dit aussi « Dans 2 jours » ; le badge rouge dit « Demain » ; la barre de budget orange dit aussi « 12,00 € au-dessus de ton budget », avec une icône. Une personne qui ne distingue pas le rouge du vert a la même information.

> À l'oral : « Les zones à toucher font 44 points au moins, avec une marge invisible pour les puces. Et la couleur ne fait que renforcer un texte, qui porte toujours l'information. »

---

## Pour l'expliquer à l'oral

Une présentation de l'architecture en deux minutes, dans cet ordre :

1. **Le but.** « Orbit regroupe tes abonnements : combien tu paies par mois, quand tombe chaque prélèvement, et où part ton argent. »
2. **La stack.** « React Native avec Expo pour une seule base de code iOS et Android. Expo Router pour la navigation par fichiers. Supabase pour les comptes et la base de données. »
3. **Les couches.** « Les écrans dans `app/`, les briques réutilisables dans `components/`, la logique partagée dans `hooks/`, et les calculs et requêtes dans `lib/`. Un calcul est écrit une seule fois et testé seul. »
4. **La règle des données.** « Rien de calculé n'est stocké. La base garde la date de départ et le prix. La prochaine échéance, le total et les économies sont recalculés à chaque affichage, donc toujours justes. »
5. **La sécurité.** « Toutes les personnes partagent les tables, mais la RLS de Supabase ne renvoie que les lignes de la personne connectée. »
6. **La réactivité.** « Les écrans réagissent aux données. Se connecter change la session, et le garde de navigation affiche l'app. Changer le thème ou le budget met à jour tous les écrans par le contexte. Une modification prévient les écrans ouverts, qui se rechargent : c'est ce qui fait marcher "Annuler". »
7. **Un exemple de règle métier.** La prochaine échéance repartie de la date d'origine (31 janvier → 28 février → 31 mars), en partie 6.4.
8. **Une fonction du téléphone.** « Les rappels sont des notifications locales. Une fonction pure calcule lesquelles envoyer et quand ; un petit module les programme. Comme rien n'est stocké, on reprogramme à chaque ouverture et après chaque modification. On explique avant de demander la permission, parce que le système ne la demande qu'une fois. » (6.9)
9. **La deuxième fonction du téléphone.** « Le verrouillage demande Face ID ou l'empreinte au téléphone, qui répond seulement oui ou non. L'app se verrouille au lancement et au retour après plus de 30 secondes : on note l'heure du départ avec `AppState`, et une fonction pure testée compare. L'écran verrouillé est une `Modal` qui passe par-dessus tout ; Face ID s'y lance tout seul, une seule fois grâce à un drapeau, et le code du téléphone sert de secours. » (6.10)

10. **La suppression du compte.** « Supprimer un compte demande la clé secrète, qui ne doit jamais être dans l'app. On passe par une Edge Function chez Supabase, qui reçoit la clé d'office. Elle lit l'identifiant dans le jeton de session, jamais dans la demande, donc on ne peut supprimer que soi-même ; on l'a vérifié avec deux comptes. Les données partent en cascade. L'app ne vide le téléphone qu'après la réponse du serveur : en cas d'échec, rien n'est supprimé. » (4.5, 6.11)

11. **Le hors-ligne.** « Sans réseau, chaque écran de données affiche "Pas de connexion", distinct de l'erreur serveur. Une fonction pure testée, `loadView`, décide à partir de trois informations : a-t-on déjà des données, le chargement a-t-il échoué, a-t-on du réseau. Les données déjà affichées restent, avec un bandeau, et tout se recharge au retour du réseau grâce à `expo-network`. On ne garde rien sur le téléphone : la synchronisation est hors périmètre. » (6.12)

12. **Les tests.** « Trois niveaux. 155 tests unitaires vérifient les calculs, comme l'échéance du 31 janvier qui tombe le 28 février puis le 31 mars. Six tests de composant affichent un morceau d'écran sans téléphone : sans réseau, "Pas de connexion" s'affiche et "Réessayer" relance le chargement ; une puce est annoncée avec le bon rôle et le bon état. Un test de bout en bout, avec Maestro, pilote la vraie app : connexion, ajout, liste, suppression, avec un compte de test dont le mot de passe n'est jamais dans le dépôt. » (partie 7, doc 19)

13. **La présentation et les animations.** « La présentation est une `Modal` par-dessus l'app. Une fonction pure testée choisit les écrans : pas d'écran Face ID sans biométrie, pas d'autorisation déjà accordée au "Revoir". Les écrans 4 et 5 appellent les mêmes fonctions d'activation que le profil. Les animations utilisent Reanimated et tournent sur le fil d'interface. Avec "Réduire les animations", on garde des fondus au lieu des mouvements, comme le demande le cahier des charges. Au lancement, un écran identique au splash natif prend le relais et s'anime pendant que l'app se prépare dessous ; l'écran verrouillé et la présentation attendent sa fin. » (6.1, 6.13, doc 20)

14. **L'accessibilité.** « Chaque élément touchable a un rôle, un nom et un état ; les gestes ont un équivalent dans les actions du lecteur d'écran ; une ligne se lit d'une traite. Les couleurs passent toutes 4,5:1, mesurées en clair et en sombre, et la couleur ne porte jamais seule l'information. Jusqu'à la plus grande taille de texte standard d'iOS, l'écran reste celui de la maquette ; au-delà, les éléments passent l'un sous l'autre et des plafonds empêchent un mot de dépasser l'écran. "Réduire les animations" remplace les mouvements par des fondus. » (partie 9, doc 21)

Questions probables, et où trouver la réponse :

- « Pourquoi ne pas stocker le total ? » → 2.5 et 6.4.
- « Comment l'accueil sait qu'un abonnement a été ajouté ? » → 6.3 et 6.5.
- « Qu'est-ce qui empêche de voir les données des autres ? » → 4.3.
- « Pourquoi additionner en centimes ? » → 6.4.
- « Comment marche l'annulation d'une suppression ? » → 6.6.
- « Que se passe-t-il si on refuse les notifications ? » → 6.9.
- « Orbit voit-elle mon visage ? Et si Face ID échoue ? » → 6.10.
- « Où est la clé secrète ? Un compte peut-il supprimer celui d'un autre ? » → 4.5 et doc 17.
- « Que se passe-t-il sans réseau ? Est-on déconnectée ? » → 4.2, 6.1 et 6.12.
- « Quelle différence entre vos trois sortes de tests ? » → partie 7, et doc 19, partie 10.
- « Et pour les personnes que les animations gênent ? » → 3.6, 9.7 et doc 20, partie 4.5.
- « Comment une personne aveugle utilise-t-elle l'app ? » → 9.1 à 9.5.
- « Et avec un texte très grand ? » → 9.6.
- « Vos couleurs sont-elles assez contrastées ? » → 9.8 et doc 21, partie 6.

---

## Pour aller plus loin

- React, les bases (en anglais) : https://react.dev/learn
- React Native, les composants de base : https://reactnative.dev/docs/components-and-apis
- Expo Router, notions de base : https://docs.expo.dev/router/basics/core-concepts/
- Supabase, la sécurité par ligne : https://supabase.com/docs/guides/database/postgres/row-level-security
- Notifications (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
- Face ID et empreinte (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/local-authentication/
- Supabase, les Edge Functions sécurisées : https://supabase.com/docs/guides/functions/auth
- Réseau, `expo-network` (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/network/
- Tests de composant, React Native Testing Library : https://oss.callstack.com/react-native-testing-library/docs/start/quick-start
- Tests de bout en bout, Maestro : https://docs.maestro.dev/get-started/supported-platform/react-native
- Animations, Reanimated (accessibilité) : https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/
- Expo, écran de lancement (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/
- Accessibilité, React Native : https://reactnative.dev/docs/accessibility
- Texte agrandi, `Text` de React Native (`maxFontSizeMultiplier`) : https://reactnative.dev/docs/text
- TypeScript pour débuter (en anglais) : https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html
