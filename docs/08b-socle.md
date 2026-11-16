# Étape 08b — Socle du cahier des charges complet

## En une phrase

On a mis l'app au niveau du nouveau cahier des charges avant d'ajouter des écrans : elle s'affiche maintenant en **clair ou en sombre**, la base accepte les **essais gratuits**, les **liens de gestion** et les **dates de pause**, l'inscription demande le **prénom et le nom**, tout est au **tutoiement**, et l'accueil applique toutes les règles d'affichage du cahier (rappels colorés, essais, pauses regroupées, anneau par tag).

Cette étape complète F1 (Compte), F2 (Ajouter) et F3 (Accueil), et prépare toutes les suivantes.

---

## 1. Les notions à connaître

Déjà vus : contexte et Provider (doc 03), hook (doc 01), table et contrainte (doc 02), test (doc 04), styles (doc 06).

**Thème**
L'ensemble des couleurs d'une app. Orbit en a deux : clair et sombre. Une même chose, par exemple « le texte principal », a une couleur différente dans chaque thème : presque noir en clair, presque blanc en sombre.

**Palette et jeton de couleur**
Dans `theme.ts`, chaque couleur porte un **nom de rôle** (`ink` pour le texte, `surface` pour le fond…), et pas un nom de teinte. C'est ce qui permet de changer de thème : le code demande « la couleur du texte », et le thème répond selon le mode actif.

**Migration**
Un script qui modifie une base de données existante (ajouter une colonne, changer une règle) sans la recréer et sans perdre les données. On en garde une trace dans le projet : `orbit/supabase/migration-01.sql`.

**Métadonnées du compte (`user_metadata`)**
Une petite fiche attachée à chaque compte Supabase, où l'on range librement des informations : ici le prénom et le nom. Pas besoin de créer une table.

**SVG**
Un format de dessin fait de formes décrites par des nombres (« un cercle de rayon 40 au centre »), et non de pixels. Le dessin reste net à toutes les tailles. On s'en sert pour l'anneau, avec la bibliothèque `react-native-svg`.

**Squelette (skeleton)**
Pendant le chargement, des formes grises prennent la place du contenu à venir. On sait tout de suite à quoi ressemblera l'écran, au lieu de regarder une roue qui tourne.

**Bord à bord (edge-to-edge)**
Sur Android, l'app dessine sous la barre d'état et sous la barre de gestes, sur toute la surface de l'écran. Conséquence : quand le clavier s'ouvre, Android ne rétrécit plus l'app pour lui faire de la place. C'est à l'app de se pousser elle-même au-dessus du clavier (section 5.4).

**Émulateur**
Un faux téléphone Android qui tourne dans une fenêtre du Mac. Il se compose d'un **profil** (taille d'écran, résolution) et d'une **image système** (Android lui-même). Plusieurs profils peuvent partager la même image.

---

## 2. Le thème clair et sombre

### 2.1 Le fichier des couleurs : `orbit/src/constants/theme.ts`

Ce fichier a été fourni avec la nouvelle maquette. Il contient deux palettes, `light` et `dark`, avec les **mêmes noms** de couleurs :

```ts
const light = { surface: '#f5f3ee', ink: '#14152b', lime: '#bfe36b', … };
const dark  = { surface: '#0f1014', ink: '#f2f1ec', lime: '#bfe36b', … };
```

Il contient aussi tout ce qui ne change pas selon le thème : espacements (`space`), arrondis (`radius`), tailles (`size`), typographie (`type`), polices (`fonts`), durées d'animation (`motion`) et les 8 couleurs de tag (`tagColors`).

Et une fonction, `makeTheme(scheme)`, qui fabrique le thème complet pour `'light'` ou `'dark'`.

### 2.2 Le fournisseur de thème : `orbit/src/hooks/use-theme.tsx`

Même principe que la session (doc 03) : un contexte, un Provider qui le tient, et un hook pour le lire.

```tsx
export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('auto');
  …
  const scheme = preference === 'auto' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
  const theme = makeTheme(scheme);
  return <ThemeContext value={{ ...theme, preference, setPreference, isLoaded }}>{children}</ThemeContext>;
}
```

Ligne par ligne :

- `useColorScheme()` : un hook de React Native qui renvoie l'apparence du téléphone, `'light'` ou `'dark'`. Quand tu changes le réglage du téléphone, le composant est re-rendu avec la nouvelle valeur.
- `preference` : le choix de l'utilisatrice, `'auto'` (par défaut), `'light'` ou `'dark'`. Il sera modifiable dans le Profil (étape 14).
- `scheme` : le thème vraiment appliqué. En `'auto'`, on suit le téléphone ; sinon, on suit le choix.
- `makeTheme(scheme)` : la palette et les mesures correspondantes.
- `{ ...theme, preference, setPreference, isLoaded }` : on met tout ça à disposition de l'app.

La préférence est gardée dans **AsyncStorage** (le stockage du téléphone, doc 00), sous la clé `orbit.theme` :

```tsx
useEffect(() => {
  AsyncStorage.getItem(STORAGE_KEY)
    .then((stored) => { if (stored === 'auto' || stored === 'light' || stored === 'dark') setPreferenceState(stored); })
    .finally(() => setIsLoaded(true));
}, []);
```

- `getItem` lit la valeur enregistrée. C'est asynchrone : `.then(…)` dit « quand la lecture est finie, fais ceci ». C'est une autre façon d'écrire `await` (doc 03).
- On vérifie que la valeur est bien l'une des trois attendues avant de l'utiliser.
- `.finally(() => setIsLoaded(true))` : dans tous les cas, on note que la lecture est terminée.

### 2.3 Utiliser le thème dans un composant

Chaque composant demande les couleurs du thème courant :

```tsx
const { colors } = useTheme();
…
<View style={[styles.row, { backgroundColor: colors.surfaceRaised }]}>
```

**Le principe de la migration de tous les fichiers :**

- ce qui **ne change pas** selon le thème (tailles, espacements, arrondis) reste dans `StyleSheet.create`, en bas du fichier ;
- ce qui **change** (les couleurs) est ajouté dans le style au moment de l'affichage, à partir de `colors`.

Pourquoi ? `StyleSheet.create` est exécuté une seule fois, au chargement du fichier. À ce moment-là, on ne sait pas encore quel thème sera actif. Les couleurs doivent donc être lues pendant l'affichage.

**Tous les écrans et composants ont été réécrits ainsi.** C'est pour ça que l'app ne compilait plus avant cette étape : le nouveau `theme.ts` n'exporte plus `Colors`, `Spacing` ni `Fonts`.

### 2.4 Le reste

- **`app.json`** : `"userInterfaceStyle": "automatic"`. Sans ce réglage, le téléphone imposerait le mode clair à l'app.
- **`orbit/src/app/_layout.tsx`** : `ThemeProvider` enveloppe toute l'app, autour de `SessionProvider`. L'écran de démarrage attend aussi que la préférence soit lue (`themeLoaded`), pour ne pas afficher une fraction de seconde le mauvais thème. La barre d'état (heure, batterie) passe en blanc en sombre, en noir en clair.

---

## 3. La base de données : `orbit/supabase/migration-01.sql`

### 3.1 Les couleurs de tag deviennent des noms

**Le besoin.** Avant, un tag enregistrait un code couleur (`#C9372F`). Le nouveau `theme.ts` nomme les 8 couleurs (`coral`, `ocean`, `pine`…), et chacune peut avoir une teinte ajustée par thème. La base doit donc stocker le **nom**, et l'app traduit le nom en couleur avec `tagColor('coral')`.

```sql
alter table public.tags drop constraint if exists tags_color_check;
```
On retire l'ancienne règle, qui n'acceptait que les 8 anciens codes. `if exists` évite une erreur si elle n'existe pas.

```sql
update public.tags set color = case color
  when '#C9372F' then 'coral'
  …
  else 'indigo'
end
where color like '#%';
```
On convertit les tags existants. `case … when … then … end` se lit « selon la valeur de `color` : si c'est `#C9372F`, mets `coral`… sinon `indigo` ». `where color like '#%'` : seulement les lignes dont la couleur commence par `#`, donc les anciennes.

```sql
alter table public.tags add constraint tags_color_check
  check (color in ('indigo', 'lavender', 'plum', 'coral', 'amber', 'olive', 'pine', 'ocean'));
```
On remet une règle, avec les 8 nouveaux noms.

### 3.2 Trois nouvelles colonnes

```sql
alter table public.subscriptions
  add column is_trial boolean not null default false,
  add column manage_url text check (manage_url is null or manage_url like 'https://%'),
  add column paused_at timestamptz;
```

| Colonne | Règle | À quoi elle sert |
| --- | --- | --- |
| `is_trial` | vrai/faux, faux par défaut | Essai gratuit. Dans ce cas, `start_date` est la **fin** de l'essai |
| `manage_url` | vide, ou commence par `https://` | Lien « Gérer ou résilier » (étape 11) |
| `paused_at` | date et heure, facultative | Moment de la mise en pause, pour calculer les économies (étapes 12 et 13) |

`like 'https://%'` : le `%` veut dire « n'importe quoi ensuite ». La base refuse donc `http://…`.

Enfin, les abonnements déjà en pause reçoivent la date du jour comme date de pause.

### 3.3 Ce que l'app a dû changer

- **`orbit/src/types/database.ts`** : les trois colonnes ajoutées aux types (doc 02).
- **`orbit/src/lib/subscriptions.ts`** : `SubscriptionInput` contient `is_trial` et `manage_url` ; `setSubscriptionPaused` remplit `paused_at` à la pause et le vide à la reprise.
- **`orbit/supabase/seed-demo.sql`** : couleur `coral` et adresse de remplacement `ton.email@exemple.com`.

### 3.4 Vérification avec deux comptes (3 novembre 2026)

Le script de la doc 05 a été relancé, complété : **22 vérifications, toutes conformes**. En plus des 18 précédentes :

| Vérification | Résultat |
| --- | --- |
| Un tag se crée avec `coral` | Conforme |
| Un ancien code `#C9372F` est refusé (code 23514) | Conforme |
| Un essai gratuit avec un lien de gestion s'enregistre | Conforme |
| Un lien en `http://` est refusé (code 23514) | Conforme |
| `is_trial` vaut faux par défaut | Conforme |
| Pause puis reprise : `paused_at` rempli puis vidé | Conforme |

---

## 4. Le compte (F1)

### 4.1 Tutoiement et textes de la maquette

Tous les messages sont repris de la maquette : « Indique ton e-mail. », « Indique ton mot de passe. », « 6 caractères minimum. », « Content de te revoir. Connecte-toi pour retrouver tes abonnements. », « Crée ton compte », « Connecte-toi »…

### 4.2 Prénom et nom : `orbit/src/lib/auth.ts`

```ts
const { data, error } = await supabase.auth.signUp({
  email: input.email,
  password: input.password,
  options: { data: { first_name: input.firstName, last_name: input.lastName } },
});
```

`options.data` : les informations à ranger dans les métadonnées du compte (section 1). Supabase les enregistre avec le compte. On les retrouve ensuite dans `session.user.user_metadata.first_name`. Le Profil les affiche déjà ; on pourra les modifier à l'étape 14.

Pour les voir dans Supabase : **Authentication > Users**, clic sur le compte, rubrique **Raw User Meta Data** (données brutes).

`signUp` reçoit maintenant **un seul objet** `input`, avec quatre propriétés, plutôt que quatre paramètres séparés. Avec un objet, on écrit `signUp({ firstName, lastName, email, password })` : impossible d'inverser le prénom et le nom par erreur.

### 4.3 L'erreur sous le bon champ

Avant, une erreur de Supabase s'affichait sous le formulaire. Le cahier demande qu'elle s'affiche **sous le champ concerné**. Les fonctions renvoient donc maintenant le champ avec le message :

```ts
export type AuthFailure = { field: 'email' | 'password' | 'form'; message: string };
…
case 'invalid_credentials':
  return { field: 'password', message: 'E-mail ou mot de passe incorrect.' };
case 'user_already_exists':
  return { field: 'email', message: 'Un compte existe déjà avec cet e-mail.' };
```

Et l'écran range le message à la bonne place :

```tsx
const failure = await signIn(email.trim(), password);
if (failure) setErrors({ [failure.field]: failure.message });
```

`{ [failure.field]: failure.message }` : les crochets autour d'un nom de propriété veulent dire « le nom est la valeur de cette variable ». Si `failure.field` vaut `'password'`, l'objet devient `{ password: 'E-mail ou mot de passe incorrect.' }`.

### 4.4 L'œil du mot de passe : `orbit/src/components/text-field.tsx`

Dès qu'un champ reçoit `secureTextEntry`, il affiche à droite un bouton œil :

```tsx
const [revealed, setRevealed] = useState(false);
…
secureTextEntry={secureTextEntry && !revealed}
```

Le texte est masqué si le champ est un mot de passe **et** qu'on n'a pas demandé à le voir. L'icône passe de l'œil ouvert à l'œil barré, et le lecteur d'écran annonce « Afficher le mot de passe » ou « Masquer le mot de passe ».

---

## 5. Le formulaire (F2)

### 5.1 L'essai gratuit

Une case à cocher, comme dans la maquette :

```tsx
<Pressable role="checkbox" aria-checked={isTrial} onPress={() => setIsTrial((on) => !on)} …>
```

- `role="checkbox"` et `aria-checked` : le lecteur d'écran annonce « Essai gratuit, case à cocher, cochée ».
- `(on) => !on` : inverse la valeur (doc 08).

Cochée, le titre de la date passe de « Premier prélèvement » à « Fin de l'essai » :

```tsx
const dateTitle = isTrial ? 'Fin de l’essai' : 'Premier prélèvement';
```

Si la date choisie est aujourd'hui, le bouton affiche « Aujourd'hui · Mardi 3 novembre 2026 », comme dans la maquette.

### 5.2 Le lien de gestion

Un champ de plus, en bas, avec l'aide de la maquette : « La page de ton compte chez le service, pour le gérer ou le résilier. » La règle, dans `validation.ts` :

```ts
export function validateManageUrl(text: string): string | undefined {
  if (!text.trim()) return undefined;
  if (!/^https:\/\/[^\s/]+\.[^\s]+$/.test(text.trim())) return 'L’adresse doit commencer par https://';
}
```

- Vide : pas d'erreur, puisque le champ est facultatif.
- Sinon, l'adresse doit commencer par `https://`, puis contenir un domaine avec un point. La base vérifie aussi `https://` (section 3.2) : double sécurité.

### 5.3 « Ton total passera à… »

Il passe dans le pied du formulaire, au-dessus du bouton, comme dans la maquette, et tient compte de l'essai : un essai en cours n'ajoute rien au total.

```ts
const added = price ? monthlyCost({ price, billing_cycle: cycle, start_date: startDay, is_paused: false, is_trial: isTrial }) : 0;
```

### 5.4 Le clavier ne cache jamais le champ (iPhone et Android)

**Le besoin.** Le cahier des charges demande que le formulaire « ne se cache jamais derrière le clavier ». Sur iPhone, c'était bon. Sur l'émulateur Android, le clavier recouvrait le bas du formulaire : impossible de faire défiler jusqu'au champ « Lien de gestion », et le bouton « Ajouter l'abonnement » était caché.

**La cause.** Les apps Expo sont « bord à bord » sur Android (section 1) : Android ne rétrécit plus l'app quand le clavier monte. Le code ne demandait d'ajustement qu'à iOS :

```tsx
// avant
<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
```

- `KeyboardAvoidingView` : une boîte fournie par React Native qui sait se pousser au-dessus du clavier.
- `behavior` : la façon de se pousser. `'padding'` ajoute en bas un espace vide de la hauteur du clavier, ce qui remonte tout le contenu.
- `Platform.OS === 'ios' ? 'padding' : undefined` : « si on est sur iOS, `'padding'`, sinon rien » (la condition ternaire `? :`, vue en doc 01). Sur Android, la boîte ne faisait donc rien.

**La correction**, la même dans trois écrans (`subscription-form.tsx`, `sign-in.tsx`, `sign-up.tsx`) :

```tsx
// après
<KeyboardAvoidingView behavior="padding">
```

Une seule valeur pour les deux plateformes, comme le recommande la documentation Expo. Quand le clavier s'ouvre, la zone qui défile s'arrête au-dessus de lui, et le pied du formulaire (total et bouton) reste visible. L'outil `Platform` n'était plus utilisé dans Connexion et Inscription : son import a été retiré.

**Piège à éviter** : ne pas régler `softwareKeyboardLayoutMode` sur `"pan"` dans `app.json` en même temps. Android ferait alors glisser l'écran, la boîte ajouterait son espace, et le champ monterait deux fois trop haut.

---

## 6. L'accueil (F3)

### 6.1 Les nouvelles règles de calcul : `orbit/src/lib/billing.ts`

**L'essai gratuit.**

```ts
export function isInTrial(sub, today = new Date()): boolean {
  return sub.is_trial && daysUntil(parseISO(sub.start_date), today) > 0;
}

export function monthlyCost(sub, today = new Date()): number {
  if (sub.is_paused || isInTrial(sub, today)) return 0;
  return sub.billing_cycle === 'monthly' ? sub.price : sub.price / 12;
}
```

Un essai est « en cours » tant que sa date de fin n'est pas atteinte. Pendant ce temps, il coûte 0. Le total, la répartition par tag et la carte s'appuient tous sur `monthlyCost` : la règle est écrite **une seule fois**.

**Exemple.** Le 3 novembre : Netflix 13,49 €/mois, et un essai Disney+ à 89,90 €/an qui finit le 12 novembre. Total : **13,49 €**. Le 12 novembre, l'essai devient payant : total 13,49 + 89,90 ÷ 12 = **20,98 €**.

**Le rappel complet.** `reminder(sub)` renvoie un badge éventuel et un texte :

| Situation | Badge rouge | Texte | Couleur du texte |
| --- | --- | --- | --- |
| Aujourd'hui | « Aujourd'hui » | « 3 nov. » | gris |
| Demain | « Demain » | « 4 nov. » | gris |
| Dans 2 ou 3 jours | — | « Dans 3 jours » | **orange, gras** |
| Dans 4 à 7 jours | — | « Dans 7 jours » | normale |
| Plus de 7 jours | — | « 29 nov. » | gris |
| Essai, plus de 1 jour | — | « 4 jours d'essai restants » | normale (orange à 2–3 jours) |
| Essai, demain | « Fin demain » | la date | gris |
| Essai, aujourd'hui | « Fin aujourd'hui » | la date | gris |

Les couleurs viennent de `reminderTone` et `reminderColor`, déjà prévues dans `theme.ts`. **Le texte porte toujours l'information** : quelqu'un qui ne voit pas les couleurs lit quand même « Dans 3 jours ».

**La phrase lue par VoiceOver.** `spokenLabel(sub)` renvoie une phrase complète, par exemple « Netflix, 13,49 € par mois, prélevé demain », « …, prélevé le 12 novembre », « …, en pause » ou « Disney+, 89,90 € par an, essai gratuit, 5 jours d'essai restants ». La ligne la donne aux lecteurs d'écran avec `aria-label`. Sans elle, VoiceOver lirait chaque morceau de texte séparément.

**La répartition par tag.** `costByTag(subs)` additionne le coût mensuel de chaque tag et trie du plus gros au plus petit. Les abonnements sans tag forment un groupe à part. Elle sert à l'anneau, et servira aux Statistiques (étape 13).

**Tests : 59** (contre 48). Les nouveaux couvrent les rappels, l'essai (en cours, terminé, exclu du total), la phrase VoiceOver et la répartition par tag.

### 6.2 La ligne : `orbit/src/components/subscription-row.tsx`

Elle applique le tableau ci-dessus, et ajoute le badge violet « Essai » (couleurs `trialBg` et `trialInk` de `theme.ts`). Un abonnement en pause garde son badge « En pause », son fond plus foncé et « exclu du total ».

### 6.3 Les pauses regroupées : `orbit/src/app/(app)/index.tsx`

La liste ne contient plus seulement des abonnements, mais deux sortes d'éléments :

```ts
type ListItem = { kind: 'row'; subscription: SubscriptionWithTag } | { kind: 'paused-header'; count: number };
```

`|` veut dire « ou » (doc 02) : un élément est **soit** une ligne d'abonnement, **soit** l'intertitre des pauses. `kind` (« sorte ») permet de savoir lequel. En parcourant les abonnements triés, on insère l'intertitre juste avant le premier abonnement en pause. `renderItem` dessine ensuite une ligne ou un intertitre selon `kind`.

### 6.4 L'anneau découpé par tag : `orbit/src/components/total-card.tsx`

```tsx
<Svg width={96} height={96} viewBox="0 0 100 100">
  <Circle cx={50} cy={50} r={40} fill="none" stroke={colors.nightLine} strokeWidth={10} />
  <G transform="rotate(-90 50 50)">
    {segments.map((segment, index) => (
      <Circle key={index} … stroke={segment.color} strokeDasharray={`${segment.length} ${CIRCUMFERENCE}`} strokeDashoffset={segment.offset} />
    ))}
  </G>
</Svg>
```

- `viewBox="0 0 100 100"` : on dessine dans un carré imaginaire de 100 × 100, affiché à 96 points.
- Le premier cercle, gris clair, est le fond de l'anneau.
- Chaque segment est un **cercle en pointillés** avec un seul trait : `strokeDasharray="longueur 251"` dessine un trait de `longueur`, puis un vide de 251 (le tour complet), donc un seul arc. `strokeDashoffset` décale le départ de l'arc, pour que chaque segment commence où le précédent s'arrête.
- `rotate(-90 50 50)` : sans rotation, un cercle SVG commence à droite (3 h). On le tourne d'un quart de tour pour commencer en haut (midi).
- La circonférence vaut 2 × π × 40 ≈ 251. Un tag qui représente 30 % du total a un arc de 0,30 × 251 ≈ 75.

Le calcul des segments est dans une petite fonction à part, `ringSegments`. Le React Compiler interdit de modifier une variable pendant l'affichage, et le cumul des fractions en a besoin.

### 6.5 Le chargement, l'erreur et « tirer pour recharger »

- **Chargement** (`orbit/src/components/home-skeleton.tsx`) : comme la maquette, un bloc pour la carte, un pour la rangée de tags, un pour le titre, puis 4 lignes grises. Le reflet animé qui les traverse viendra avec les animations (étape 17).
- **Erreur** : « Impossible de charger tes abonnements. », « Vérifie ta connexion internet, puis réessaie. » et un bouton « Réessayer ».
- **Tirer pour recharger** : `RefreshControl`, fourni par React Native, ajouté à la `FlatList` :

  ```tsx
  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.inkMuted} />}
  ```

  Quand on tire la liste vers le bas, React Native appelle `handleRefresh`. Celle-ci passe `refreshing` à vrai (la roue tourne), recharge les données (`await refresh()`), puis repasse `refreshing` à faux.

---

## 7. La navigation par onglets

### 7.1 Ce qui a changé

Avant, la barre du bas était un simple bandeau dessiné en bas de l'accueil, et « Profil » ouvrait un nouvel écran **par-dessus**, avec une flèche de retour. Dans la maquette, ce sont de **vrais onglets** : la barre reste visible partout, et on passe d'un onglet à l'autre sans empiler d'écrans.

On a donc réorganisé les dossiers :

```
src/app/(app)/
├── _layout.tsx           pile : les onglets, avec le formulaire en modal par-dessus
├── subscription-form.tsx
└── (tabs)/
    ├── _layout.tsx       les onglets, avec la barre de la maquette
    ├── index.tsx         Abonnements (l'accueil)
    ├── statistics.tsx    Statistiques
    └── profile.tsx       Profil
```

Le dossier `(tabs)` est un groupe (doc 03) : son nom entre parenthèses n'apparaît pas dans les adresses. L'accueil reste `/`, le Profil est `/profile`, les Statistiques `/statistics`.

### 7.2 Le fichier des onglets : `src/app/(app)/(tabs)/_layout.tsx`

```tsx
import { Tabs } from 'expo-router/js-tabs';
…
<Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.surface } }}>
  <Tabs.Screen name="index" options={{ title: 'Abonnements' }} />
  <Tabs.Screen name="statistics" options={{ title: 'Statistiques' }} />
  <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
</Tabs>
```

- `Tabs` vient de `expo-router/js-tabs`. **Attention :** beaucoup d'exemples écrivent `import { Tabs } from 'expo-router'`. Dans la version installée, cette façon est marquée comme dépréciée.
- `Tabs.Screen` : un onglet par fichier, dans l'ordre d'affichage. `title` est le texte sous l'icône.
- `tabBar={(props) => <TabBar {...props} />}` : au lieu de la barre par défaut, on affiche **la nôtre**, dessinée comme la maquette. Expo Router lui donne des informations (`props`) : la liste des onglets, l'onglet actif, et les fonctions pour changer d'onglet.

### 7.3 La barre : `src/components/tab-bar.tsx`

```tsx
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  …
  {state.routes.map((route, index) => {
    const focused = state.index === index;
    …
    function onPress() {
      const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigateToTab(route.key);
    }
```

- `state.routes` : la liste des onglets. `state.index` : le numéro de l'onglet actif.
- `descriptors[route.key].options.title` : le titre donné dans `Tabs.Screen`.
- `emitter.emit({ type: 'tabPress', … })` : on prévient Expo Router qu'un onglet a été touché. Un écran pourrait réagir à cet événement, par exemple remonter en haut de sa liste.
- `navigateToTab(route.key)` : on passe à cet onglet, s'il n'était pas déjà actif.
- `insets.bottom` : la hauteur de la barre de geste de l'iPhone, pour que la barre ne passe pas dessous.

Ce code reprend exactement celui de la barre par défaut d'Expo Router, lu dans les fichiers installés. La doc de React Navigation montre une autre version (avec `navigation.navigate`) qui ne correspond pas à celle fournie par Expo Router 58.

### 7.4 Les écrans

- **Abonnements** : l'accueil, sans l'ancienne barre dessinée à la main. Le bouton « + » se place 16 points au-dessus de la vraie barre.
- **Statistiques** : son titre, et l'état vide de F8 quand il n'y a aucun abonnement (« Pas encore de statistiques » et « Ajouter un abonnement »). Avec des abonnements, l'onglet n'affiche que son titre jusqu'à l'étape 13.
- **Profil** : titré « Compte et paramètres », sans flèche de retour puisque c'est un onglet. Le contenu complet arrive à l'étape 14.

### 7.5 À savoir : Expo Go range les données par adresse

Expo Go garde les données de chaque projet (dont la session) **selon l'adresse du serveur** : `exp://127.0.0.1:8081`, `exp://127.0.0.1:8082` et `exp://10.x.x.x:8081` sont, pour lui, trois apps différentes. Si l'app s'ouvre sur l'écran Connexion alors que tu étais connectée, vérifie d'abord l'adresse utilisée. Ce n'est pas un problème de l'app : une fois installée sur un téléphone, elle n'a qu'une seule adresse.

---

## 8. Ce que tu as eu à faire

1. Lancer `migration-01.sql` dans **SQL Editor** et la nommer « Orbit – Migration 01 (cahier complet) ».
2. Vérifier dans **Table Editor** les trois colonnes de `subscriptions` et la couleur `coral` du tag.

### Les émulateurs Android (16 novembre 2026)

Trois émulateurs, tous sous Android 37, pour tester un petit, un moyen et un grand écran :

| Nom | Écran | Usage |
| --- | --- | --- |
| `Small_Phone` | 720 × 1280 | Le cas le plus serré : textes coupés, clavier |
| `Medium_Phone` | 1080 × 2400 | La référence |
| `Pixel_10_Pro_XL` | 1344 × 2992 | Grand écran : espaces trop vides |

Ils apparaissent dans **Android Studio > Device Manager**.

Pour que le terminal trouve les outils Android, ajouter ces lignes à la fin du fichier `~/.zshrc`, puis ouvrir un nouveau terminal :

```
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH
```

- `ANDROID_HOME` : indique à Expo où le SDK Android est installé.
- `PATH` : la liste des dossiers où le terminal cherche les commandes. On y ajoute ceux de `emulator` et de `adb`.

Sans ces lignes, `npx expo start` répond `spawn emulator ENOENT` : il ne trouve pas l'émulateur.

**Lancer l'app sur un émulateur choisi :** depuis `orbit/`, taper `npx expo start --port 8082`, puis appuyer sur **Maj + A** (« select an Android device or emulator ») et choisir le téléphone avec les flèches. La touche **a** seule ouvre l'émulateur déjà lancé.

**Afficher le clavier de l'émulateur** quand on tape avec celui du Mac. Sans ce réglage, Android cache le clavier à l'écran et le test ne veut rien dire. L'émulateur étant lancé, taper dans le terminal :

```
adb shell settings put secure show_ime_with_hard_keyboard 1
```

- `adb` : l'outil qui envoie des ordres à l'émulateur depuis le Mac.
- `shell settings put` : modifie un réglage d'Android.
- `show_ime_with_hard_keyboard 1` : « montrer le clavier à l'écran même avec un clavier physique branché » (`1` = oui).

Le réglage est propre à chaque émulateur : le refaire une fois sur `Small_Phone` et sur `Pixel_10_Pro_XL`.

---

## 9. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint` et `npm test` (59 tests).

**Changer le thème du simulateur :** menu **Features > Toggle Appearance**, la fenêtre du simulateur étant au premier plan. Le raccourci dépend de la version de Xcode. Sur un vrai téléphone : **Réglages > Luminosité et affichage > Sombre**.

### Résultats (3 novembre 2026, simulateur iPhone)

| Test | Résultat |
| --- | --- |
| Inscription vide : une erreur sous chaque champ | Conforme (testé par toi) |
| Mauvais mot de passe : erreur sous le mot de passe | Conforme |
| Œil du mot de passe | Conforme |
| Connexion et Accueil en clair et en sombre | Conformes (captures) |
| Inscription, Formulaire et Profil en sombre | Conformes (testé par toi) |
| Anneau corail + gris | Conforme |
| « Fin aujourd'hui », « Essai · 4 jours d'essai restants », « Dans 7 jours », date en gris | Conformes |
| Intertitre « Abonnements en pause » | Conforme |
| Tirer pour recharger | Conforme |
| Essai gratuit : « Fin de l'essai », badge, total inchangé | Conforme |
| Lien en `http://` refusé | Conforme |
| Onglets : la barre reste sur les trois onglets, l'onglet actif en gras | Conforme (testé par toi) |
| Fermer puis rouvrir Expo Go à la même adresse : toujours connectée | Conforme |

### Résultats (16 novembre 2026, émulateur Android Medium_Phone)

| Test | Résultat |
| --- | --- |
| Avant correction : clavier ouvert, défiler jusqu'en bas du formulaire | Bloqué, le bas du formulaire et le bouton restent sous le clavier |
| Après correction : défiler jusqu'à « Lien de gestion (facultatif) » | Conforme (testé par toi) |
| Toucher « Lien de gestion » : le champ reste au-dessus du clavier | Conforme (testé par toi) |
| Bouton « Ajouter l'abonnement » visible clavier ouvert | Conforme (capture) |
| Créer un compte : le bas de l'écran reste accessible | Conforme (testé par toi) |

### Résultats (16 novembre 2026, émulateur Android Small_Phone, 720 × 1280)

| Test | Résultat |
| --- | --- |
| Formulaire : bouton au-dessus du clavier, défilement jusqu'en bas | Conforme (testé par toi) |
| Connexion : le champ actif reste visible ; le bouton « Se connecter » passe sous le clavier, mais on l'atteint en faisant défiler | Conforme : la règle porte sur le champ actif, pas sur le bouton |

---

## 10. Ce qui reste à surveiller

- **Le clavier sur Android** : vérifié sur `Medium_Phone` et `Small_Phone`. Sur le petit écran, le bouton « Se connecter » passe sous le clavier ; on l'atteint en faisant défiler. Un espace vide reste entre le bouton et le clavier : c'est la marge de la barre de gestes, gardée alors que le clavier la recouvre. À reprendre à l'étape 18.
- **« Dans 2–3 jours » en orange** : couvert par les tests, pas encore vu à l'écran, faute de données.
- **Squelettes et écran d'erreur** : trop brefs ou trop rares pour être vus ; revérifiés à l'étape 18.
- **Ton e-mail dans l'historique GitHub** : retiré du fichier, mais encore présent dans le premier commit poussé.
- **`npm audit`** : 47 failles signalées dans des dépendances indirectes depuis `react-native-svg`. Revues à l'étape 19.

---

## Pour aller plus loin

- Thèmes clair et sombre avec Expo : https://docs.expo.dev/develop/user-interface/color-themes/
- `useColorScheme` : https://reactnative.dev/docs/usecolorscheme
- `react-native-svg` avec Expo : https://docs.expo.dev/versions/v58.0.0/sdk/svg/
- `RefreshControl` : https://reactnative.dev/docs/refreshcontrol
- Métadonnées à l'inscription (`options.data`) : https://supabase.com/docs/reference/javascript/auth-signup
- Modifier une table (`alter table`) : https://www.postgresql.org/docs/current/sql-altertable.html
- Gérer le clavier avec Expo : https://docs.expo.dev/guides/keyboard-handling/
- `KeyboardAvoidingView` : https://reactnative.dev/docs/keyboardavoidingview
- `softwareKeyboardLayoutMode` dans `app.json` : https://docs.expo.dev/versions/v58.0.0/config/app/
- Créer et lancer un émulateur avec Expo : https://docs.expo.dev/workflow/android-studio-emulator/
