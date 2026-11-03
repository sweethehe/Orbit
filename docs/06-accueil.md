# Étape 06 — Accueil (F3)

## En une phrase

L'écran d'accueil affiche maintenant tes **vrais** abonnements, lus dans Supabase : le total mensuel en haut, puis la liste triée du prochain prélèvement au plus lointain, avec pour chaque ligne une icône, le nom, le rappel (« Demain »), la date et le montant. Ta maquette avec ses données écrites à la main a été remplacée.

C'est la fonctionnalité **F3 — Accueil** du cahier des charges.

Cette doc contient aussi un **cours sur React Native** (section 2) : comment est construit un écran, comment le mettre en page, comment réagir à un appui. Avec lui, tu dois pouvoir créer une page toi-même. Un exercice guidé t'y attend (section 5).

---

## 1. Les notions à connaître

Déjà vus : composant, props, état, hook (doc 01) ; contexte, `async` (doc 03) ; `filter`, `map` (doc 04) ; hook de chargement (doc 05).

**Rendu (render)**
Le fait de dessiner l'interface à l'écran. Un composant « rend » ce que renvoie sa fonction. Quand son état ou ses props changent, React le **re-rend** : il rappelle la fonction et met à jour l'écran.

**Composant natif**
Un composant fourni par React Native, qui devient un vrai élément iPhone ou Android. `<View>` devient une `UIView` sur iPhone, une `View` sur Android. C'est pour ça qu'on parle d'app « native » : ce ne sont pas des pages web.

**Flexbox**
Le système de mise en page de React Native : comment les éléments se placent les uns par rapport aux autres (en colonne, en ligne, centrés, espacés…).

**Rendu conditionnel**
Afficher un élément seulement si une condition est vraie.

**Liste virtualisée**
Une liste qui ne dessine que les éléments visibles à l'écran, et pas les mille qui sont plus bas. C'est ce que fait `FlatList`.

**Favicon**
La petite icône d'un site, celle qu'on voit dans l'onglet du navigateur.

---

## 2. Cours : comment est construit un écran React Native

### 2.1 Un écran = un fichier = une fonction

Avec Expo Router (doc 00), chaque fichier de `src/app/` est un écran. Le fichier **exporte par défaut** une fonction qui renvoie ce qu'il faut afficher :

```tsx
import { Text, View } from 'react-native';

export default function BonjourScreen() {
  return (
    <View>
      <Text>Bonjour</Text>
    </View>
  );
}
```

- `import { Text, View } from 'react-native';` : on importe deux composants de React Native.
- `export default function BonjourScreen()` : la fonction de l'écran. Le nom importe peu, mais par convention il finit par `Screen`. Il doit commencer par une majuscule : c'est ainsi que React reconnaît un composant.
- `return ( … );` : ce que l'écran affiche, écrit en **JSX** (doc 00). Les parenthèses permettent d'écrire le JSX sur plusieurs lignes.

Si ce fichier s'appelle `src/app/(app)/bonjour.tsx`, l'écran est accessible à l'adresse `/bonjour`.

### 2.2 Les règles du JSX

Le JSX ressemble à du HTML, avec quelques règles :

| Règle | Exemple |
| --- | --- |
| Une balise s'ouvre et se ferme | `<View> … </View>` |
| Une balise sans contenu se ferme elle-même avec `/>` | `<Image source={…} />` |
| Un composant renvoie **un seul** élément racine. Pour en renvoyer plusieurs, on les enveloppe dans une `<View>` ou un fragment `<> … </>` (doc 01) | `return (<View><A /><B /></View>);` |
| Les accolades `{ }` insèrent du JavaScript | `<Text>{abonnement.name}</Text>` |
| Les props textuelles s'écrivent entre guillemets, les autres entre accolades | `variant="titleLg"`, `size={22}`, `onPress={refresh}` |
| **Tout texte doit être dans un `<Text>`** (ou notre `<AppText>`) | `<View>Bonjour</View>` fait planter l'app |

La dernière règle surprend souvent. Sur le web, on peut écrire du texte n'importe où. En React Native, non : une `View` ne sait pas afficher de texte.

### 2.3 Les composants de base

| Composant | Rôle | Équivalent web |
| --- | --- | --- |
| `View` | Une boîte, pour regrouper et mettre en page | `<div>` |
| `Text` / `AppText` | Du texte | `<p>`, `<span>` |
| `Pressable` | Une zone qui réagit au toucher | `<button>` |
| `TextInput` / `TextField` | Un champ de saisie (doc 01) | `<input>` |
| `ScrollView` | Une zone qui défile (pour un contenu court) | une `<div>` avec défilement |
| `FlatList` | Une liste qui défile (pour beaucoup d'éléments) | — |
| `Image` (expo-image) | Une image | `<img>` |
| `ActivityIndicator` | La roue de chargement qui tourne | — |

Dans Orbit, on utilise nos propres versions quand elles existent : `AppText` plutôt que `Text`, `Button` plutôt qu'un `Pressable` nu, `Screen` pour envelopper un écran (doc 01). Elles appliquent automatiquement le design system.

### 2.4 Mettre en forme : les styles

Un style est un objet JavaScript, passé à la prop `style` :

```tsx
<View style={{ padding: 16, backgroundColor: Colors.surfaceRaised }}>
```

Pour garder le JSX lisible, on regroupe les styles en bas du fichier avec `StyleSheet.create` (doc 01), puis on les utilise par leur nom :

```tsx
<View style={styles.carte}> … </View>

const styles = StyleSheet.create({
  carte: {
    padding: Spacing[4],
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceRaised,
  },
});
```

On peut combiner plusieurs styles avec une liste. Le dernier gagne en cas de conflit, et un `false` est ignoré :

```tsx
<View style={[styles.row, subscription.is_paused && styles.paused]}>
```

Ici : toujours le style `row`, et en plus le style `paused` **seulement si** l'abonnement est en pause. Si `is_paused` est faux, l'expression vaut `false` et React Native l'ignore.

**Les unités.** Pas de `px` : on écrit des nombres. `padding: 16` veut dire 16 « points », une unité qui s'adapte à la densité de l'écran. 16 points font la même taille physique sur tous les téléphones.

**Les propriétés les plus utiles :**

| Propriété | Effet |
| --- | --- |
| `padding`, `paddingHorizontal`, `paddingVertical`, `paddingTop`… | Espace **à l'intérieur** de la boîte, autour du contenu |
| `margin`, `marginTop`… | Espace **à l'extérieur** de la boîte |
| `gap` | Espace **entre** les enfants d'une boîte. Plus simple que des marges sur chaque enfant |
| `backgroundColor` | Couleur de fond |
| `borderWidth`, `borderColor`, `borderRadius` | Bordure et arrondi des coins |
| `width`, `height` | Taille fixe |
| `opacity` | Transparence, de 0 (invisible) à 1 (opaque) |
| `boxShadow` | Ombre (doc 01) |

### 2.5 Mettre en page : flexbox

Chaque `View` place ses enfants selon quelques règles. Les trois propriétés essentielles :

**`flexDirection` : dans quel sens ?**

- `'column'` (par défaut) : les enfants s'empilent de **haut en bas**.
- `'row'` : les enfants se placent de **gauche à droite**.

**`justifyContent` : comment répartir dans ce sens ?**

- `'flex-start'` (par défaut) : collés au début.
- `'center'` : au centre.
- `'space-between'` : le premier au début, le dernier à la fin, l'espace restant réparti entre eux.

**`alignItems` : comment aligner dans l'autre sens ?**

- `'stretch'` (par défaut) : étirés sur toute la largeur (ou hauteur).
- `'center'` : centrés.
- `'flex-start'` / `'flex-end'` : au début / à la fin.

**`flex: 1` : « prends toute la place disponible ».**

Exemple réel, la ligne d'abonnement :

```
┌──────────────────────────────────────────────────────┐
│ [N]   Netflix                              13,49 €   │
│       Demain · 30 oct.                      / mois   │
└──────────────────────────────────────────────────────┘
  icône  texte (flex: 1, prend toute la place)  montant
```

```tsx
<View style={styles.row}>          // flexDirection: 'row' → icône, texte, montant côte à côte
  <SubscriptionIcon … />           // largeur fixe : 44
  <View style={styles.text}>       // flex: 1 → prend toute la place restante
    <AppText>Netflix</AppText>     // empilés en colonne (par défaut)
    <AppText>Demain · 30 oct.</AppText>
  </View>
  <View style={styles.amount}>     // alignItems: 'flex-end' → calés à droite
    <AppText>13,49 €</AppText>
    <AppText>/ mois</AppText>
  </View>
</View>
```

Et la barre du haut de l'accueil : `flexDirection: 'row'` et `justifyContent: 'space-between'` mettent le titre à gauche et le bouton Profil à droite. `alignItems: 'center'` les aligne verticalement.

### 2.6 Réagir à un appui

On utilise `Pressable` (ou notre `Button`, qui l'utilise en interne) avec la prop `onPress` :

```tsx
<Pressable onPress={() => setCompteur(compteur + 1)}>
  <AppText>Appuie</AppText>
</Pressable>
```

- `onPress` reçoit **une fonction**, que React Native appellera au moment de l'appui.
- `() => setCompteur(compteur + 1)` : une fonction fléchée (doc 01) qui ajoute 1 au compteur.

**Piège classique :** écrire `onPress={setCompteur(compteur + 1)}` (sans `() =>`) appelle la fonction **tout de suite**, pendant l'affichage, au lieu d'attendre l'appui. Règle : si on doit passer un paramètre, on enveloppe dans `() => …`. Sinon, on passe la fonction directement par son nom, sans parenthèses : `onPress={refresh}`.

### 2.7 Retenir une valeur qui change : l'état

Pour qu'un écran change après un appui, il faut un **état** (doc 01) :

```tsx
const [compteur, setCompteur] = useState(0);
```

- `compteur` : la valeur actuelle (0 au départ).
- `setCompteur` : la fonction pour la changer.
- Quand on appelle `setCompteur(5)`, React **re-rend** l'écran avec `compteur` qui vaut 5.

On ne modifie jamais l'état directement (`compteur = 5` ne fait rien à l'écran). On passe toujours par la fonction `set…`.

### 2.8 Afficher selon une condition

Trois façons, toutes utilisées dans l'accueil :

**1. Sortir plus tôt avec `if` et `return`** : afficher un écran complètement différent. (L'accueil utilise finalement des ternaires enchaînées pour ça, voir 3.1, mais le principe est le même.)

```tsx
if (isLoading) {
  return <Screen><ActivityIndicator /></Screen>;
}
```

Tant que les données chargent, on affiche seulement la roue. Le reste de la fonction n'est pas exécuté.

**2. La condition ternaire `? :`** : afficher A **ou** B.

```tsx
{subscriptions.length > 0 ? <AppText>Prochains prélèvements</AppText> : null}
```

Si la liste n'est pas vide, on affiche le titre, sinon rien (`null`).

**3. Une valeur calculée avant le `return`** : préparer un texte.

```tsx
const caption = subscription.is_paused ? 'En pause' : reminder ? `${reminder} · ${date}` : date;
```

Se lit : si en pause → « En pause » ; sinon, s'il y a un rappel → « Demain · 30 oct. » ; sinon → « 12 nov. ».

### 2.9 Afficher une liste

Pour une liste de données, on utilise `FlatList` :

```tsx
<FlatList
  data={sortSubscriptions(subscriptions)}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <SubscriptionRow subscription={item} />}
/>
```

- `data` : la liste des éléments à afficher. Ici, les abonnements triés par `sortSubscriptions` (doc 04).
- `keyExtractor` : donne un identifiant unique à chaque élément, ici son `id`. React s'en sert pour savoir quelle ligne a changé, sans tout redessiner.
- `renderItem` : la fonction qui dessine **une** ligne. `FlatList` l'appelle pour chaque élément visible, en lui passant `{ item }`, l'élément concerné.

Options utilisées :

| Prop | Rôle |
| --- | --- |
| `ListHeaderComponent` | Ce qui s'affiche **au-dessus** des lignes, et défile avec elles : titre, carte du total |
| `ListEmptyComponent` | Ce qui s'affiche **quand la liste est vide** : l'état vide |
| `contentContainerStyle` | Le style de la zone qui contient les lignes. `gap` y espace les lignes |
| `showsVerticalScrollIndicator={false}` | Cache la barre de défilement |

**Pourquoi pas `ScrollView` + `map` ?** Ça marche aussi : `{liste.map((x) => <Ligne key={x.id} … />)}`. Mais tout est dessiné d'un coup, même les lignes invisibles. `FlatList` ne dessine que ce qui est à l'écran. Pour un formulaire court, `ScrollView` suffit (doc 03). Pour une liste de données, on prend `FlatList`.

### 2.10 Aller vers un autre écran

Deux façons, avec Expo Router :

```tsx
// 1. Un lien, dans le JSX
<Link href="/profile" asChild>
  <Pressable>…</Pressable>
</Link>

// 2. Une instruction, dans une fonction
import { router } from 'expo-router';
router.push('/profile');   // ouvre l'écran par-dessus (bouton retour possible)
router.back();             // revient à l'écran précédent
router.replace('/');       // remplace l'écran actuel (pas de retour)
```

`asChild` (doc 03) : le lien utilise notre `Pressable` comme zone d'appui. On utilise `Link` quand un élément mène toujours au même endroit. On utilise `router` quand on change d'écran après une action, par exemple après un enregistrement.

### 2.11 Découper en composants

Un écran devient vite long. On le découpe en **composants**, chacun dans son fichier de `src/components/`. Un composant reçoit ses données par ses **props** :

```tsx
type SubscriptionRowProps = {
  subscription: SubscriptionWithTag;
};

export function SubscriptionRow({ subscription }: SubscriptionRowProps) {
  return ( … );
}
```

- `type SubscriptionRowProps = { … }` : la liste des props attendues, avec leur type. TypeScript signalera un oubli.
- `({ subscription }: SubscriptionRowProps)` : on récupère la prop `subscription`.
- `export function` (sans `default`) : un fichier de composant peut en exporter plusieurs. On l'importe avec des accolades : `import { SubscriptionRow } from '@/components/subscription-row';`.

L'écran utilise ensuite `<SubscriptionRow subscription={item} />`, comme une balise.

---

## 3. Ce qui a été fait

L'accueil reproduit la maquette « Tableau de bord » et « État vide ». À ta demande, les boutons de la maquette sont **tous présents**, même ceux qui ne fonctionnent pas encore : ils seront branchés quand leur écran existera.

### 3.1 L'écran d'accueil : `orbit/src/app/(app)/index.tsx`

Sa structure :

```
HomeScreen (SafeAreaView : respecte l'encoche en haut)
├── si chargement → roue
├── si erreur → message + bouton « Réessayer »
├── sinon → FlatList
│   ├── en-tête (ListHeaderComponent)
│   │   ├── date du jour (« Jeudi 29 octobre ») + « Mes abonnements »
│   │   ├── TotalCard : la carte sombre du total
│   │   └── « Prochains prélèvements · par date » (si la liste n'est pas vide)
│   ├── une SubscriptionRow par abonnement, triées
│   └── si aucun abonnement → état vide (ListEmptyComponent)
│       ├── OrbitIllustration
│       ├── « Rien en orbite pour l'instant » + message
│       └── bouton « + Ajouter un abonnement » (inactif jusqu'à l'étape 08)
├── bouton rond « + » en bas à droite (inactif jusqu'à l'étape 08)
└── TabBar : la barre du bas
```

**Choisir quoi afficher.** Les trois cas (chargement, erreur, liste) sont choisis avec deux conditions ternaires enchaînées (section 2.8) :

```tsx
{isLoading ? ( <roue> ) : error ? ( <message d'erreur> ) : ( <FlatList …> )}
```

Se lit : si ça charge → la roue ; sinon, s'il y a une erreur → le message ; sinon → la liste. Le bouton « + » et la barre du bas sont **en dehors** de cette condition : ils sont toujours affichés.

**Les données** viennent du hook de la doc 05 :

```tsx
const { subscriptions, isLoading, error, refresh } = useSubscriptions();
```

L'écran ne sait pas comment on parle à Supabase : c'est le travail du hook.

**La date du jour :**

```tsx
const today = format(new Date(), 'EEEE d MMMM', { locale: fr });
…
{today.charAt(0).toUpperCase() + today.slice(1)}
```

`EEEE` = le jour de la semaine en toutes lettres. date-fns l'écrit en minuscule (« jeudi 29 octobre ») : on met la première lettre en majuscule (`charAt(0).toUpperCase()`) et on recolle le reste (`slice(1)`, « à partir du 2ᵉ caractère »).

**La place sous la liste.** La barre du bas et le bouton « + » sont posés **par-dessus** la liste. Sans précaution, ils cacheraient les dernières lignes. On ajoute donc de l'espace en bas de la liste :

```tsx
const insets = useSafeAreaInsets();
const bottomSpace = TAB_BAR_HEIGHT + insets.bottom;
…
contentContainerStyle={[styles.list, { paddingBottom: bottomSpace + 108 }]}
```

`useSafeAreaInsets()` donne la taille des zones cachées de l'écran (doc 01). `insets.bottom` est la hauteur de la barre de geste en bas de l'iPhone. 108 est l'espace prévu par la maquette pour le bouton « + ».

**Un bouton qui ne fait rien encore.** Le bouton « + » est un `Pressable` sans `onPress` : il réagit visuellement au toucher (il fonce), mais ne déclenche rien. Un commentaire indique qu'il sera branché à l'étape 08 :

```tsx
{/* Ouvrira le formulaire à l'étape 08. */}
<Pressable role="button" aria-label="Ajouter un abonnement" style={…}>
```

`{/* … */}` est la façon d'écrire un commentaire **à l'intérieur** du JSX.

**Positionner par-dessus : `position: 'absolute'`.** Le bouton « + » utilise :

```tsx
fab: { position: 'absolute', right: Spacing[6], width: 60, height: 60, … }
```

Normalement, un élément prend sa place dans le flux, après le précédent (flexbox, section 2.5). Avec `position: 'absolute'`, il sort du flux et se place par rapport aux bords de son parent : ici à 24 points du bord droit (`right`) et à une distance calculée du bas (`bottom`). C'est ce qui le fait « flotter » au-dessus de la liste. On l'appelle souvent *FAB* (*Floating Action Button*, bouton d'action flottant).

### 3.2 La carte du total : `orbit/src/components/total-card.tsx`

```
┌────────────────────────────────────────┐
│ TOTAL MENSUEL               ╭──────╮   │
│ 73,50 €                     │  6   │   │
│ soit 882,00 € par an        │ abos │   │
│                             ╰──────╯   │
│ ───────────────────────────────────────│
│ 3 prélèvements cette semaine  54,51 €  │
└────────────────────────────────────────┘
```

| Élément | Calcul | Fonction (doc 04) |
| --- | --- | --- |
| Total mensuel | Mensuels + annuels ÷ 12, actifs seulement | `monthlyTotal` |
| « soit X par an » | Total mensuel × 12, comme dans la maquette | `formatEuro(total * 12)` |
| « Aucun abonnement suivi » | Affiché à la place quand il n'y a aucun abonnement | — |
| Anneau | Nombre d'abonnements suivis (en pause compris) | `subscriptions.length` |
| Ligne « cette semaine » | Abonnements actifs prélevés dans les 7 prochains jours, et la somme de leurs prix | `upcomingWeek` (nouvelle) |

**Le symbole € plus petit.** Dans la maquette, « € » est plus petit que le montant. On écrit donc le montant sans symbole (nouvelle fonction `formatAmount` : « 73,50 »), puis un second texte plus petit **à l'intérieur** du premier :

```tsx
<AppText variant="amountHero" color={Colors.onNight}>
  {formatAmount(total)}
  <AppText color={Colors.onNight} style={styles.currency}>{' €'}</AppText>
</AppText>
```

Un `Text` placé dans un autre `Text` reste sur la même ligne et peut avoir son propre style. C'est la seule façon de mélanger plusieurs styles dans une même ligne de texte. On fait pareil pour « soit **882,00 €** par an », où le montant est en vert et en gras.

**L'anneau** est un simple cercle : une `View` carrée de 96 points dont `borderRadius` vaut la moitié de la largeur, ce qui la rend ronde. `borderWidth: 10` dessine l'anneau. Dans la maquette, l'anneau est découpé en arcs de couleur, un par catégorie. Dessiner des arcs demande une bibliothèque de dessin (`react-native-svg`), absente de la stack. L'anneau est donc d'une seule couleur pour l'instant.

**Deux nouvelles fonctions dans `orbit/src/lib/billing.ts`** (doc 04), chacune avec ses tests :

- `upcomingWeek(subs)` renvoie `{ count, total }` : le nombre de prélèvements actifs des 7 prochains jours et leur somme. Exemple : Netflix demain (13,49 €) et Spotify dans 7 jours (11,12 €) → `{ count: 2, total: 24.61 }`. Un abonnement dans 8 jours ou en pause ne compte pas.
- `formatAmount(1260.74)` renvoie « 1 260,74 », sans le symbole.

Les tests passent de 45 à 48.

### 3.3 Une ligne d'abonnement : `orbit/src/components/subscription-row.tsx`

```
┌───────────────────────────────────────────────┐
│ [N]  Netflix                         13,49 €  │
│      (Demain) 30 oct.                 / mois  │
└───────────────────────────────────────────────┘
```

Elle suit la maquette :

| Situation | Sous le nom |
| --- | --- |
| Prélèvement aujourd'hui ou demain | Badge rouge « Aujourd'hui » / « Demain », puis la date |
| Dans 2 à 7 jours | « Dans 3 jours · 2 nov. » |
| Plus loin | « 12 nov. » |
| En pause | Badge vert pâle « En pause », puis « exclu du total ». La ligne est « enfoncée » : fond `surfaceSunken` (beige plus foncé) au lieu du blanc, sans ombre. Le nom et le montant passent en gris (`inkMuted`), l'icône à 45 % d'opacité |

Le **badge** est un texte avec un fond coloré et des coins arrondis (`borderRadius: Radius.pill`). `overflow: 'hidden'` est nécessaire sur iPhone pour que le fond respecte les coins arrondis d'un texte.

Les abonnements en pause sont automatiquement en bas de la liste, grâce à `sortSubscriptions` (doc 04).

**Pourquoi ce choix pour la pause ?** Dans la maquette, seule l'icône est grisée, et la ligne ressemble presque à une ligne active. On reste dans les couleurs du design system : le fond `surfaceSunken`, déjà utilisé pour les zones « en creux », fait paraître la ligne en retrait, et le gris `inkMuted` est la couleur des textes secondaires. Le changement se fait avec un style ajouté seulement si l'abonnement est en pause : `style={[styles.row, paused && styles.pausedRow]}` (section 2.4).

### 3.4 L'icône : `orbit/src/components/subscription-icon.tsx`

**La règle du cahier des charges.** Si un site est renseigné, on affiche son favicon. Sans site, ou si l'image ne charge pas : un carré de couleur avec la première lettre du nom en majuscule, de la couleur du tag, ou grise sans tag.

```tsx
const [failed, setFailed] = useState(false);

if (website && !failed) {
  return (
    <View style={[styles.tile, styles.imageTile]}>
      <Image
        source={{ uri: `https://www.google.com/s2/favicons?domain=${website}&sz=128` }}
        style={styles.image}
        onError={() => setFailed(true)}
      />
    </View>
  );
}

return (
  <View style={[styles.tile, { backgroundColor: tagColor ?? Colors.lineStrong }]}>
    <AppText variant="monogram" color={Colors.onTag}>{name.charAt(0).toUpperCase()}</AppText>
  </View>
);
```

- `failed` : un état qui retient « l'image a-t-elle échoué ? ». Faux au départ.
- `if (website && !failed)` : s'il y a un site **et** que l'image n'a pas échoué, on affiche l'image.
- `source={{ uri: … }}` : l'adresse de l'image, fournie par le service de favicons de Google cité par le cahier des charges.
- `onError={() => setFailed(true)}` : si l'image ne charge pas, `failed` passe à vrai. Le composant est re-rendu, la condition devient fausse, et c'est la lettre qui s'affiche.
- `tagColor ?? Colors.lineStrong` : `??` veut dire « si la valeur de gauche est vide (`null`), prends celle de droite ». Pas de tag → gris.

`Image` vient de la bibliothèque `expo-image`, déjà installée. Elle garde les images en mémoire : le favicon n'est pas retéléchargé à chaque affichage.

### 3.5 L'illustration de l'état vide : `orbit/src/components/orbit-illustration.tsx`

Dans la maquette, c'est un dessin vectoriel (SVG) de 4 cercles : un grand cercle, un cercle en pointillés, un disque gris au centre et une « planète » vert lime. On le reproduit avec 4 `View` rondes, posées les unes sur les autres avec `position: 'absolute'` (section 3.1) dans une boîte de 132 × 132 points.

```ts
const circle = (radius: number, centerX = 70, centerY = 70) => ({
  width: radius * 2 * scale,
  height: radius * 2 * scale,
  borderRadius: radius * scale,
  left: (centerX - radius) * scale,
  top: (centerY - radius) * scale,
});
```

Cette petite fonction traduit un cercle du dessin d'origine (un centre et un rayon) en style React Native : une largeur et une hauteur égales au diamètre, des coins arrondis égaux au rayon (ce qui rend le carré rond), et une position (`left`, `top`). `scale` réduit le dessin de 140 à 132 points. `centerX = 70` donne une valeur par défaut au paramètre (doc 01) : le centre du dessin.

`borderStyle: 'dashed'` dessine le cercle en pointillés. `aria-hidden` indique aux lecteurs d'écran d'ignorer ce dessin purement décoratif.

### 3.6 La barre du bas : `orbit/src/components/tab-bar.tsx`

**Écart avec le cahier des charges :** il dit « pas de barre d'onglets ». Tu as choisi de l'afficher comme dans la maquette.

| Onglet | Effet |
| --- | --- |
| Abonnements | Onglet actif : texte en gras et noir. On est déjà dessus |
| Statistiques | Ne fait rien : l'écran Statistiques est hors V1 |
| Profil | Ouvre l'écran Profil (doc 07) |

Les onglets sont décrits dans une liste, puis affichés avec `map` (doc 04) :

```tsx
const tabs: Tab[] = [
  { label: 'Abonnements', icon: { ios: 'rectangle.grid.1x2', android: 'view_agenda', web: 'view_agenda' }, active: true },
  { label: 'Statistiques', icon: { … } },
  { label: 'Profil', icon: { … }, onPress: () => router.push('/profile') },
];
…
{tabs.map((tab) => (
  <Pressable key={tab.label} onPress={tab.onPress} …>
    <SymbolView name={tab.icon} … />
    <AppText …>{tab.label}</AppText>
  </Pressable>
))}
```

- Chaque onglet a un texte, une icône par plateforme (bibliothèque `expo-symbols`), et éventuellement `active` et `onPress`.
- `key={tab.label}` : quand on affiche une liste avec `map`, chaque élément doit avoir une `key` unique, comme le `keyExtractor` de `FlatList` (section 2.9).
- `router.push('/profile')` ouvre le Profil par-dessus l'accueil (section 2.10).

**Pourquoi une barre « maison » et pas de vrais onglets ?** Expo Router sait créer de vrais onglets, où chaque onglet garde son propre écran. Mais Orbit n'a qu'un seul vrai onglet, puisque Statistiques est hors V1, et le Profil s'ouvre déjà par-dessus avec sa flèche de retour (doc 07). Une simple barre posée en bas de l'accueil suffit, et changer d'avis plus tard ne demandera de modifier que ce fichier.

La barre tient compte de la barre de geste de l'iPhone : sa hauteur est `56 + insets.bottom`, avec un espace intérieur en bas de `insets.bottom`.

### 3.7 Le bouton : `orbit/src/components/button.tsx`

Deux changements :

- **`icon`** (facultatif) : une icône avant le texte, comme le « + » de « Ajouter un abonnement ». Le bouton passe en `flexDirection: 'row'` pour aligner l'icône et le texte.
- **`onPress` devient facultatif** (`onPress?:`, avec un `?`) : un bouton peut être affiché avant que son action existe. Il réagit au toucher, mais ne fait rien.

### 3.8 Fichiers supprimés ou remplacés

- `orbit/src/app/(app)/design-system.tsx` : l'écran de test de l'étape 01, comme prévu.
- Ta maquette de `index.tsx`, remplacée par le vrai accueil.
- Le bouton rond Profil en haut à droite, remplacé par l'onglet Profil.
- Une couleur ajoutée dans `orbit/src/constants/theme.ts` : `nightLine`, le trait clair de la carte sombre (séparateur et anneau), reprise de la maquette.

## 4. Configuration : ajouter des abonnements d'exemple

Le formulaire n'existant pas encore, on ajoute des exemples directement dans la base avec un script SQL : `orbit/supabase/seed-demo.sql`. *Seed* veut dire « graine » : des données de départ.

### 4.1 Ce que fait le script

Il crée pour ton compte un tag « Streaming » (rouge) et 6 abonnements. Leurs dates sont calculées à partir d'aujourd'hui (`current_date + 1` = demain), pour montrer chaque cas :

| Abonnement | Prix | Date de départ | Ce qu'il montre |
| --- | --- | --- | --- |
| Salle de sport | 29,90 €/mois | aujourd'hui | « Aujourd'hui », lettre grise (pas de site, pas de tag) |
| Netflix | 13,49 €/mois | demain | « Demain », favicon de netflix.com |
| Spotify | 11,12 €/mois | dans 3 jours | « Dans 3 jours », favicon |
| Disney+ | 8,99 €/mois | dans 12 jours | Date seule, lettre rouge (tag Streaming) |
| Assurance | 120 €/an | il y a 200 jours | Annuel : prochaine échéance dans 165 jours, « / an » |
| Adobe | 19,99 €/mois | dans 5 jours | **En pause** : grisé, en bas, exclu du total |

**Total attendu : 73,50 €** = 29,90 + 13,49 + 11,12 + 8,99 + 120 ÷ 12. Adobe, en pause, ne compte pas.

**Comment il fonctionne :**

- `with me as (select id from auth.users where email = '…')` : `with` prépare un résultat intermédiaire, nommé `me`. Ici, l'identifiant de ton compte, retrouvé grâce à ton e-mail dans la table des comptes (doc 03).
- `streaming as (insert into public.tags … returning id, user_id)` : crée le tag, et `returning` renvoie son identifiant pour la suite.
- `insert into public.subscriptions (…) select … from streaming, (values …)` : ajoute un abonnement par ligne de la liste `values`.
- `case when v.tagged then streaming.id end` : si la colonne `tagged` est vraie, on met l'identifiant du tag, sinon rien (`null`).

**Pourquoi ça marche alors que RLS protège les tables ?** Le SQL Editor du tableau de bord travaille avec les droits d'administrateur de la base, qui ne sont pas soumis à RLS. C'est pour ça qu'on doit préciser soi-même le `user_id`. L'app, elle, ne passe jamais par là.

### 4.2 Le lancer

1. Dans VS Code, ouvre `orbit/supabase/seed-demo.sql`.
2. Ligne `where email = 'ton.email@exemple.com'` : remplace l'adresse par **celle de ton compte Orbit**, celle utilisée pour t'inscrire dans l'app. Garde les apostrophes autour.
3. Copie tout le fichier.
4. Supabase > **SQL Editor** > **New query** > colle > **Run**.
   Pour retrouver la requête plus tard, renomme-la : dans la liste à gauche de l'éditeur, trois points à côté de la requête > **Rename**, et nomme-la **« Orbit – Données d'exemple »**.
5. Message attendu : **Success. No rows returned**.
6. Vérifie dans **Table Editor** > `subscriptions` : 6 lignes.

Si tu obtiens `Success` mais qu'aucune ligne n'apparaît, l'e-mail ne correspond à aucun compte. Vérifie-le dans **Authentication > Users**.

Pour **tout effacer** et recommencer, crée une nouvelle requête nommée **« Orbit – Effacer les données d'exemple »** et lance (en remplaçant l'e-mail) :

```sql
delete from public.tags where user_id = (select id from auth.users where email = 'ton.email@exemple.com');
delete from public.subscriptions where user_id = (select id from auth.users where email = 'ton.email@exemple.com');
```

---

## 5. Exercice : créer une page toi-même

**Objectif :** un écran `/a-propos` qui affiche un titre, un texte et un bouton qui compte les appuis. Il n'est pas prévu dans Orbit : c'est un exercice, à supprimer ensuite.

1. Crée le fichier `orbit/src/app/(app)/a-propos.tsx`. Il est dans `(app)`, donc réservé aux personnes connectées (doc 03).
2. Écris :

   ```tsx
   import { useState } from 'react';
   import { StyleSheet } from 'react-native';

   import { AppText } from '@/components/app-text';
   import { Button } from '@/components/button';
   import { Screen } from '@/components/screen';
   import { Colors, Spacing } from '@/constants/theme';

   export default function AProposScreen() {
     const [appuis, setAppuis] = useState(0);

     return (
       <Screen>
         <AppText variant="titleLg" style={styles.titre}>À propos</AppText>
         <AppText color={Colors.inkMuted}>Orbit regroupe tes abonnements.</AppText>
         <AppText variant="amount">Appuis : {appuis}</AppText>
         <Button label="Appuyer" onPress={() => setAppuis(appuis + 1)} />
       </Screen>
     );
   }

   const styles = StyleSheet.create({
     titre: {
       marginTop: Spacing[8],
     },
   });
   ```

3. Pour l'ouvrir, ajoute un lien dans l'accueil (`index.tsx`), par exemple juste après la ligne `<TotalCard subscriptions={subscriptions} />`. Ajoute aussi `import { Link } from 'expo-router';` en haut du fichier :

   ```tsx
   <Link href="/a-propos">
     <AppText>À propos</AppText>
   </Link>
   ```

4. Enregistre. L'app se recharge toute seule. Appuie sur « À propos » : ton écran s'ouvre. Appuie sur « Appuyer » : le compteur augmente.
5. Variante : les éléments sont collés les uns aux autres. Pour les espacer, enveloppe-les dans une `<View style={{ gap: Spacing[4] }}>` … `</View>`, à l'intérieur de `<Screen>`. Ajoute `View` à l'import : `import { StyleSheet, View } from 'react-native';`.
6. Supprime le fichier et le lien quand tu as fini.

Ce que l'exercice t'a fait utiliser : un écran (2.1), du JSX (2.2), des composants (2.3), un style (2.4), un appui (2.6), un état (2.7) et un lien (2.10).

---

## 6. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint` et `npm test` doivent passer.

Dans l'app :

| Situation | Résultat attendu |
| --- | --- |
| Compte sans abonnement | Comme la maquette « État vide » : total « 0,00 € », « Aucun abonnement suivi », anneau « 0 abos », « Rien de prélevé cette semaine · 0,00 € », illustration, « Rien en orbite pour l'instant », bouton « Ajouter un abonnement », bouton « + », barre du bas. **Vérifié le 29/10** |
| Onglet Profil | Ouvre l'écran Profil (doc 07). **Vérifié le 29/10** |
| Bouton « + », « Ajouter un abonnement », onglet Statistiques | Réagissent au toucher, mais ne font rien encore |
| Après le script d'exemples | Total « 73,50 € », « soit 882,00 € par an », anneau « 6 abos », « 3 prélèvements cette semaine · 54,51 € » |
| Ordre de la liste | Salle de sport (badge « Aujourd'hui »), Netflix (badge « Demain »), Spotify (« Dans 3 jours »), Disney+, Assurance, puis Adobe (badge « En pause », « exclu du total », icône grisée) |
| Netflix, Spotify, Adobe | Favicon du site |
| Salle de sport, Assurance | Lettre sur fond gris |
| Disney+ | Lettre sur fond rouge (tag Streaming) |

Le rond bleu avec une roue dentée, en haut à droite dans Expo Go, est le **menu de développement** d'Expo Go. Il ne fait pas partie de l'app. On peut le déplacer en le faisant glisser.

---

## 7. Ce qui reste à surveiller

- **Boutons inactifs** : « + » et « Ajouter un abonnement » seront branchés sur le formulaire à l'étape 08. L'onglet Statistiques restera inactif (hors V1).
- **Anneau d'une seule couleur** : la maquette le découpe par catégorie, ce qui demanderait la bibliothèque `react-native-svg`, absente de la stack.
- **Écart avec le cahier des charges** : la barre d'onglets, à ta demande.
- **Toucher une ligne n'ouvre rien encore** : le détail arrive à l'étape 11.
- **La rangée de tags** pour filtrer arrive à l'étape 09.
- **Testé sur simulateur iPhone uniquement.**

---

## Pour aller plus loin

- Composants de base de React Native : https://reactnative.dev/docs/components-and-apis
- Flexbox dans React Native : https://reactnative.dev/docs/flexbox
- Styles : https://reactnative.dev/docs/style
- `FlatList` : https://reactnative.dev/docs/flatlist
- `Pressable` : https://reactnative.dev/docs/pressable
- `expo-image` : https://docs.expo.dev/versions/v58.0.0/sdk/image/
- `expo-symbols` (icônes) : https://docs.expo.dev/versions/v58.0.0/sdk/symbols/
- Navigation avec Expo Router : https://docs.expo.dev/router/introduction/
