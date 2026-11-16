# Étape 11 — La fiche détail d'un abonnement

## En une phrase

Toucher une ligne de l'accueil ouvre maintenant la **fiche** de l'abonnement : la date du prochain prélèvement en toutes lettres avec un compte à rebours (« J-3 »), le montant, le coût sur un an, la part du budget, les 3 prochaines échéances, l'état des rappels et, s'il existe, le lien « Gérer ou résilier ».

C'est la fonctionnalité F6 du cahier des charges.

---

## 1. Les notions à connaître

Déjà vus : route et écran (doc 00), composant, props, état (doc 01), `async` / `await` (doc 03), focus d'un écran et `useFocusEffect` (doc 05), rendu conditionnel (doc 06), fonction pure et test (doc 04), `?.` (doc 01), `??` (doc 06), gabarit de texte (doc 03).

**Route dynamique**
Une route dont une partie de l'adresse change. Le fichier s'appelle `[id].tsx` : les crochets disent « ici, n'importe quelle valeur ». Une seule page sert pour tous les abonnements, comme un formulaire vierge qu'on remplit avec la fiche de Netflix ou de Spotify. L'adresse `/subscription/8f3c…` ouvre la fiche de l'abonnement dont l'identifiant est `8f3c…`.

**Paramètre de route**
La valeur prise par la partie variable de l'adresse : ici, l'identifiant de l'abonnement. L'écran le lit avec `useLocalSearchParams`.

**Pile de navigation (stack)**
Les écrans s'empilent comme des cartes. Ouvrir la fiche pose une carte par-dessus l'accueil ; « Retour » l'enlève et l'accueil réapparaît, tel qu'on l'avait laissé.

**Navigateur intégré**
Une page web qui s'ouvre par-dessus l'app, sans la quitter (Safari sur iPhone, Chrome sur Android). On la ferme avec « OK » ou « Fermer », et on revient dans Orbit. Fourni par `expo-web-browser`.

**Compte à rebours**
Le nombre de jours avant une date, écrit « J-3 ». Le jour même, la fiche affiche « Aujourd'hui ».

---

## 2. Ce que l'on voit à l'écran

De haut en bas :

1. **La barre du haut** : un bouton rond « Retour » et un bouton « Modifier ». La barre d'onglets du bas est cachée sur cette fiche.
2. **Le bandeau lime** : « Prochain prélèvement », la date en toutes lettres (« Jeudi 12 novembre ») et une pastille sombre « J-3 ».
3. **La carte sombre**, qui chevauche le bandeau : la grande icône (56 points), le nom, « Streaming · Mensuel » et le montant en grand, suivi de « / mois ».
4. Selon le cas :
   - **en pause** : un bandeau vert pâle « En pause — exclu du total jusqu'à sa reprise. » ;
   - **en essai** : un bandeau violet « Essai gratuit · 5 jours restants », « Devient payant le 12 novembre · 13,49 € / mois » et une barre qui se remplit au fil de l'essai.
5. **Deux cartes chiffrées** : « Coût annuel » et « Part du budget ». Sans budget, la seconde reste là et dit « Aucun budget défini ».
6. **« Prochaines échéances »** : les 3 dates sur une petite frise, la première en gras avec un point de la couleur du tag, chacune avec son montant. En dessous, la ligne « Rappels ».
7. Si un lien de gestion existe, un bouton **« Gérer ou résilier »**.
8. **En bas, fixés**, deux boutons qui dépendent du cas :

| Cas | Bouton de gauche | Bouton de droite |
| --- | --- | --- |
| Abonnement actif | « Mettre en pause » | « Supprimer » (rouge) |
| En pause | « Reprendre » (lime) | « Supprimer » |
| Essai avec lien de gestion | « Gérer ou résilier » (lime) | « Supprimer » |
| Essai sans lien | — | « Supprimer » seul, sur toute la largeur |

Un essai ne propose jamais « Mettre en pause » : le cahier des charges l'interdit, parce que l'essai continue chez le service quoi qu'il arrive.

« Modifier », « Mettre en pause », « Reprendre » et « Supprimer » sont **affichés mais pas encore actifs** : ils seront branchés à l'étape 12.

---

## 3. Ce qui a été fait

### 3.1 Les calculs : `orbit/src/lib/billing.ts`

Quatre fonctions pures (doc 04), testées.

**Les 3 prochaines échéances.**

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

- `dateAt(periods)` : la date d'origine **plus** un certain nombre de mois (ou d'années). `dateAt(0)` est la date d'origine, `dateAt(2)` deux mois plus tard. On repart toujours de la date d'origine, d'où la règle du 31 janvier (doc 04).
- `while (dateAt(periods) < todayStart) periods += 1;` : tant que la date calculée est passée, on avance d'une période. On s'arrête sur la première date qui tombe aujourd'hui ou après : c'est la prochaine échéance.
- `Array.from({ length: count }, (_, index) => …)` : fabrique une liste de `count` éléments (ici 3). Pour chaque position `index` (0, 1, 2), on calcule `dateAt(periods + index)` : la prochaine, puis les deux suivantes. Le `_` est un paramètre qu'on n'utilise pas.

**Pourquoi l'ancienne fonction a changé.** `nextBillingDate` (doc 04) faisait déjà la même boucle. Plutôt que d'avoir deux fois le même calcul, elle demande maintenant une seule date à la nouvelle fonction : `return upcomingBillingDates(sub, 1, today)[0];` (`[0]` = le premier élément de la liste). Les tests existants de `nextBillingDate` passent toujours, ce qui prouve que rien n'a changé pour l'accueil.

**Exemple.** Abonnement du 31 janvier, aujourd'hui le 1er février : 28 février, 31 mars, 30 avril.

**Le compte à rebours.**

```ts
export function countdown(days: number): string {
  return days === 0 ? 'Aujourd’hui' : `J-${days}`;
}
```

Condition ternaire (doc 01) : 0 jour donne « Aujourd'hui », sinon « J- » suivi du nombre.

**La part du budget.**

```ts
export function budgetShare(cost: number, budget: number | null): number | null {
  if (!budget || budget <= 0) return null;
  return Math.round((cost / budget) * 100);
}
```

- `!budget` : vrai si le budget est `null` (pas de budget) ou `0`.
- `null` en retour veut dire « pas de budget » : la carte affiche alors « Aucun budget défini » au lieu d'un pourcentage.
- `Math.round(…)` : arrondi à l'unité, comme le demande le cahier.

**Exemple.** Navigo 88,80 € par mois, budget 150 € : 88,80 ÷ 150 = 0,592, soit 59 %.

**La barre de l'essai.**

```ts
export function trialProgress(daysLeft: number): number {
  return Math.max(6, Math.min(100, Math.round(100 - (daysLeft / 30) * 100)));
}
```

- On suppose un essai de 30 jours : plus il reste de jours, moins la barre est remplie.
- `Math.min(100, …)` : jamais plus de 100 %. `Math.max(6, …)` : jamais moins de 6 %, pour que la barre reste visible au début. C'est la formule de la maquette.

**Exemple.** 15 jours restants : 100 − 50 = 50 %. 3 jours : 90 %. 30 jours : 6 %.

### 3.2 La route : `orbit/src/app/(app)/subscription/[id].tsx` (nouveau)

**Pourquoi un vrai écran et pas une feuille.** La fiche est une page complète, avec un bouton retour et le balayage depuis le bord gauche sur iPhone. C'est le rôle de la pile de navigation. Elle est rangée dans le groupe `(app)` mais **en dehors** de `(tabs)`, ce qui cache la barre d'onglets, comme dans la maquette.

Elle est déclarée dans `orbit/src/app/(app)/_layout.tsx` :

```tsx
<Stack.Screen name="subscription/[id]" />
```

**Ouvrir la fiche** depuis l'accueil (`index.tsx`) :

```tsx
<SubscriptionRow
  subscription={item.subscription}
  onPress={() => router.navigate({ pathname: '/subscription/[id]', params: { id: item.subscription.id } })}
/>
```

- `pathname: '/subscription/[id]'` : le modèle de la route, avec ses crochets.
- `params: { id: … }` : la valeur à mettre à la place de `[id]`. C'est la forme que montre la documentation d'Expo Router.

**Lire l'identifiant** dans la fiche :

```tsx
const { id } = useLocalSearchParams<{ id: string }>();
```

- `useLocalSearchParams` : le hook d'Expo Router qui donne les paramètres de la route.
- `<{ id: string }>` : on dit à TypeScript qu'on attend un `id` sous forme de texte.
- `const { id } = …` : on sort `id` de l'objet renvoyé (déstructuration, doc 01).

**Charger l'abonnement.**

```tsx
const load = useCallback(async () => {
  try {
    const found = await fetchSubscription(id);
    if (!found) router.back();
    setSubscription(found);
    setError(null);
  } catch (caught) {
    setError(caught instanceof Error ? caught.message : String(caught));
  }
}, [id]);

useFocusEffect(useCallback(() => { load(); }, [load]));
```

- `fetchSubscription(id)` existait depuis l'étape 05 : il demande à Supabase **une** ligne de `subscriptions`, avec son tag. La RLS (doc 02) garantit qu'on ne peut lire que ses propres abonnements, même en devinant un identifiant.
- `if (!found) router.back();` : si l'abonnement n'existe plus (supprimé sur un autre téléphone, par exemple), on revient à la liste au lieu d'afficher une fiche vide.
- `useFocusEffect` (doc 05) : la fiche se recharge chaque fois qu'elle redevient visible. À l'étape 12, après une modification, elle montrera tout de suite les nouvelles valeurs.
- En cas d'erreur réseau : le message « Impossible de charger tes abonnements. » et un bouton « Réessayer » qui relance `load`.

**Le budget** vient des métadonnées du compte (doc 08b) :

```tsx
const budgetValue = Number(session?.user.user_metadata?.monthly_budget) || null;
```

- `session?.user.user_metadata?.monthly_budget` : la clé `monthly_budget` de la fiche du compte, si elle existe. Les `?.` évitent une erreur quand elle manque.
- `Number(…)` : transforme la valeur en nombre. Sans budget, on obtient `NaN` (« pas un nombre »), et `|| null` remplace ce `NaN` par `null`.
- Le budget se saisira dans le Profil à l'étape 14. D'ici là, la carte affiche « Aucun budget défini » (section 6 pour en mettre un à la main).

**La carte « Part du budget » a deux visages.**

```tsx
{share !== null ? (
  <>
    <AppText style={styles.statValue}>{`${share} %`}</AppText>
    …la barre…
  </>
) : (
  <AppText variant="bodyLg">Aucun budget défini</AppText>
)}
```

- `share !== null ? (…) : (…)` : avec un budget, le pourcentage et sa barre ; sans budget, « Aucun budget défini ».
- `<>` et `</>` : un **fragment**, une boîte invisible qui regroupe plusieurs éléments sans rien ajouter à l'écran. Une condition ternaire ne peut renvoyer qu'un seul élément : le fragment en fait un seul avec deux (le pourcentage et la barre).

**Pourquoi ne pas cacher la carte, comme le disait le cahier ?** En test, tu as remarqué qu'une carte qui disparaît ne dit pas à l'utilisatrice qu'un budget existe. La carte reste donc, avec « Aucun budget défini ». Pour en ajouter un, l'accueil propose le lien « Définir un budget » sous le total (étape 14), comme dans la maquette. Le cahier des charges, la roadmap et le document pour l'IA de design ont été mis à jour. À l'étape 14, toucher cette carte mènera au champ budget du profil.

**L'essai** reprend la règle de la liste :

```tsx
const r = reminder(sub);
const trial = r.trial;
```

`reminder` (doc 08b) considère l'abonnement en essai **jusqu'au jour de fin inclus**. Ainsi, la liste affiche « Fin aujourd'hui » et la fiche affiche « Fin de l'essai · Aujourd'hui » le même jour, sans contradiction.

**Les textes qui changent selon le cas :**

```tsx
const nextLabel = trial ? 'Fin de l’essai' : sub.is_paused ? 'Échéance si tu le reprends' : 'Prochain prélèvement';
```

Deux conditions ternaires à la suite : essai d'abord, puis pause, sinon le cas normal. Ce sont les trois libellés de la maquette.

**Les dates en toutes lettres**, avec `date-fns` (doc 04) :

```tsx
const nextLong = capitalize(format(dues[0], 'EEEE d MMMM', { locale: fr }));
```

- `'EEEE d MMMM'` : le modèle d'écriture. `EEEE` = le jour de la semaine en entier, `d` = le numéro du jour, `MMMM` = le mois en entier.
- `{ locale: fr }` : en français (« jeudi », « novembre »).
- `capitalize` : met la première lettre en majuscule, « Jeudi 12 novembre ».
- Pour un abonnement annuel, la frise utilise `'d MMMM yyyy'` (« 12 novembre 2027 ») : l'année compte plus que le jour de la semaine.

**Les boutons du bas** sont rangés dans une liste, construite selon le cas :

```tsx
if (sub.is_paused) actions.push({ key: 'resume', label: 'Reprendre', variant: 'primary', … });
else if (!trial) actions.push({ key: 'pause', label: 'Mettre en pause', variant: 'secondary', … });
else if (canManage) actions.push({ key: 'manage', label: 'Gérer ou résilier', variant: 'primary', …, onPress: openManage });
actions.push({ key: 'delete', label: 'Supprimer', variant: 'danger' });
```

- `actions.push(…)` : ajoute un bouton à la liste.
- `if` / `else if` : un seul des trois premiers cas s'applique, dans cet ordre. C'est le tableau de la section 2.
- « Supprimer » est toujours ajouté à la fin.
- Les boutons sans `onPress` ne font rien pour l'instant (étape 12). Le composant `Button` le permet depuis l'étape 06.

**« Gérer ou résilier ».**

```tsx
const openManage = () => {
  if (sub.manage_url) WebBrowser.openBrowserAsync(sub.manage_url);
};
```

`openBrowserAsync` (bibliothèque `expo-web-browser`, installée à l'étape 08b) ouvre l'adresse dans le navigateur intégré. Le `if` protège le cas où il n'y a pas de lien. On n'attend pas (`await`) la fermeture du navigateur : l'app n'a rien à faire ensuite.

**La mise en page.**

- Le bandeau lime a 74 points de marge en bas, et la carte sombre remonte de 72 points (`marginTop: -72`) : elle le **chevauche**, comme dans la maquette. Une marge négative fait remonter un élément sur celui d'avant.
- Les boutons du bas sont posés en `position: 'absolute'` contre le bas de l'écran. La liste qui défile garde une marge en bas (`size.listBottom`) pour que rien ne se cache dessous.
- À ta demande, les deux cartes chiffrées et les bandeaux « En pause » et « Essai » ont 20 points d'espace au-dessus (`marginTop: space[2]`, qui s'ajoute aux 12 points habituels), et la frise aussi.

### 3.3 Les composants modifiés

**`orbit/src/components/subscription-row.tsx`** : la ligne était une simple `View`. C'est maintenant un `Pressable` avec `role="button"` et une prop `onPress`. À la pression, elle se réduit à 97 % (`motion.pressScale`) : c'est le retour visuel demandé par la checklist du cours. VoiceOver lit toujours la phrase complète (« Netflix, 13,49 € par mois, prélevé demain »), puis « bouton ».

**`orbit/src/components/subscription-icon.tsx`** : nouvelle prop `large` pour l'icône de 56 points de la fiche, avec une initiale de 26 points.

**`orbit/src/constants/theme.ts`** :

- `heroBg` et `heroInk` : les couleurs du bandeau lime (lime vif et texte foncé en clair ; vert sombre et texte vert pâle en sombre). Elles étaient dans la maquette mais pas dans `theme.ts`.
- `size.detailTile: 56` : la taille de la grande icône.

---

## 4. Règles métier appliquées

| Règle (cahier des charges) | Exemple |
| --- | --- |
| Prochain prélèvement et compte à rebours | Navigo du 29, aujourd'hui le 16 novembre : « Dimanche 29 novembre », « J-13 » |
| « Aujourd'hui » à 0 jour | Prélèvement ce jour : pastille « Aujourd'hui » |
| 3 prochaines échéances | Navigo : 29 novembre, 29 décembre, 29 janvier, chacune 88,80 € |
| Coût annuel | Mensuel 88,80 € → 1 065,60 € ; annuel 120 € → 120,00 € |
| Part du budget = coût mensuel ÷ budget, arrondi | 88,80 ÷ 150 → 59 % ; en pause → 0 % |
| Sans budget, la carte le dit | Pas de `monthly_budget` → « Aucun budget défini » |
| Un essai ne se met pas en pause | Essai Disney+ : « Gérer ou résilier » à la place de « Mettre en pause » |

---

## 5. Les tests

8 tests de plus dans `orbit/__tests__/billing-test.ts` (81 en tout) :

- 3 échéances d'un mensuel, d'un annuel, à partir du 31 janvier, et quand l'échéance tombe aujourd'hui ;
- `countdown` : « J-3 », « J-1 », « Aujourd'hui » ;
- `budgetShare` : 9 %, 50 %, 0 %, et `null` sans budget ;
- `trialProgress` : 6 %, 50 %, 90 %, 100 %.

---

## 6. Configuration à faire soi-même

Rien d'obligatoire. Pour voir la carte « Part du budget » avant l'étape 14 :

1. Supabase, menu de gauche > **SQL Editor** > **New query**.
2. Coller, avec l'e-mail de ton compte :

   ```sql
   update auth.users
   set raw_user_meta_data = raw_user_meta_data || '{"monthly_budget": 150}'::jsonb
   where email = 'ton.email@exemple.com';
   ```

   - `update auth.users` : modifie la table des comptes, gérée par Supabase.
   - `raw_user_meta_data` : la fiche d'informations du compte (prénom, nom…).
   - `|| '{…}'::jsonb` : **ajoute** la clé `monthly_budget` sans effacer le reste. `jsonb` est le format de cette fiche.
   - `where email = …` : seulement pour ton compte.
3. **Run**. On doit lire « Success. 1 row affected ».
4. Dans l'app : se déconnecter puis se reconnecter (onglet Profil). La session gardée sur le téléphone contient une copie des métadonnées, recopiée seulement à la connexion.

---

## 7. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (81 tests). Puis `npx expo start --port 8082` et la touche **i**.

### Résultats (16 novembre 2026, simulateur iPhone 17)

| Test | Résultat |
| --- | --- |
| Toucher une ligne ouvre la fiche, sans barre d'onglets ; « Retour » revient à l'accueil | Validé par toi |
| Bandeau, J-X, carte sombre, coût annuel, 3 échéances, rappels | Validé par toi |
| Espaces de 20 points autour des cartes chiffrées et au-dessus des bandeaux | Ajoutés à ta demande |
| Carte « Part du budget » sans budget | « Aucun budget défini », ajouté à ta demande ; à revoir avec un budget après la requête de la section 6 |

---

## 8. Ce qui reste à surveiller

- **Boutons inactifs** : « Modifier », « Mettre en pause », « Reprendre », « Supprimer » sont branchés à l'étape 12.
- **Rappels** : la ligne dit « Désactivés » jusqu'à l'étape 15.
- **Animations** : l'icône qui grossit de 90 à 100 % à l'ouverture, le bandeau « En pause » qui se déplie. Étape 17.
- **Android** : la fiche n'a pas été testée sur l'émulateur (bouton retour du système, flèche « ← » d'Android).
- **Écart de texte** : le bandeau d'essai suit la maquette du 16 novembre (« Essai gratuit · 5 jours restants » et « Devient payant le … »), plus détaillée que l'ancienne phrase du cahier. Le cahier et la roadmap ont été mis à jour.

---

## 9. Pour l'expliquer à l'oral

« Quand on touche une ligne de l'accueil, l'app ouvre une **route dynamique**, `subscription/[id]` : un seul écran qui sert pour tous les abonnements, rempli avec l'identifiant passé dans l'adresse. L'écran lit cet identifiant avec `useLocalSearchParams`, puis demande l'abonnement à Supabase. La sécurité RLS garantit qu'on ne lit que ses propres données.

Rien de ce qui s'affiche n'est stocké en base : la prochaine échéance, les 3 suivantes, le « J-3 », le coût annuel et la part du budget sont **calculés dans l'app** par des fonctions pures de `billing.ts`, testées automatiquement. J'ai fusionné le calcul de la prochaine échéance avec celui des 3 échéances, pour n'avoir qu'une seule règle, celle du 31 janvier.

L'écran s'adapte à l'état de l'abonnement : en pause, en essai, avec ou sans budget, avec ou sans lien de gestion. Sans budget, la carte « Part du budget » ne disparaît pas : elle affiche « Aucun budget défini », pour que la fonction ne reste pas invisible. Un essai ne propose pas la pause, parce qu'il continue chez le service. Le lien « Gérer ou résilier » s'ouvre dans le navigateur intégré grâce à `expo-web-browser`, sans quitter l'app. »

---

## Pour aller plus loin

- Routes dynamiques : https://docs.expo.dev/router/basics/notation/
- Paramètres de route (`useLocalSearchParams`) : https://docs.expo.dev/router/reference/url-parameters/
- Naviguer entre les écrans (`router.navigate`, `router.back`) : https://docs.expo.dev/router/basics/navigation/
- `expo-web-browser` (`openBrowserAsync`) : https://docs.expo.dev/versions/v58.0.0/sdk/webbrowser/
- Modèles de date de `date-fns` (`EEEE`, `MMMM`) : JSDoc de `orbit/node_modules/date-fns/format.d.ts`
