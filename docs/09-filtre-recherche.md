# Étape 09 — Filtrer et rechercher

## En une phrase

Sur l'accueil, on peut maintenant **filtrer la liste par tag** (une rangée « Tous · Streaming · Musique… ») et **chercher un abonnement par son nom**, sans se soucier des majuscules ni des accents. Les deux se combinent, et deux écrans expliquent quoi faire quand rien ne correspond.

C'est la fonctionnalité F4 du cahier des charges.

---

## 1. Les notions à connaître

Déjà vus : état et `useState` (doc 01), rendu conditionnel et `FlatList` (doc 06), tableau et `filter` (doc 04), gabarit de texte `` `…${…}` `` (doc 03), `?.` (doc 01), `??` (doc 06), test automatique (doc 04), `role` et `aria-…` (doc 01).

**Filtre**
On garde une partie d'une liste selon une règle, sans rien effacer. Comme un tamis : les abonnements qui ne passent pas sont seulement cachés. Changer de tag ou vider la recherche les fait réapparaître.

**Recherche « insensible aux accents et aux majuscules »**
Pour l'app, `é`, `e` et `E` sont la même lettre pendant la recherche. Taper `telerama` trouve « Télérama », taper `NETF` trouve « Netflix ».

**Défilement horizontal**
Une bande qu'on fait glisser de gauche à droite, comme une pellicule photo. Utile quand les tags ne tiennent pas tous sur la largeur de l'écran.

**Hermes**
Le moteur qui exécute le code JavaScript de l'app sur le téléphone. Il ne propose pas toutes les fonctions qu'on trouve dans un navigateur web : il faut vérifier dans sa documentation avant d'en utiliser une (section 3.1).

---

## 2. Ce que l'on voit à l'écran

Sous la carte du total, dans cet ordre :

1. le champ **« Rechercher un abonnement »**, en forme de pilule, avec une loupe à gauche ; une croix apparaît à droite dès qu'on a tapé quelque chose ;
2. la **rangée des tags** : « Tous », puis chaque tag avec sa pastille de couleur ; elle n'apparaît qu'une fois un premier tag créé ;
3. « Prochains prélèvements » et la liste, filtrée.

Le **total, l'anneau et la ligne « cette semaine » ne changent pas** : ils comptent toujours tous les abonnements. Le cahier des charges le demande, parce que le total doit rester la vraie somme payée chaque mois.

Deux états « aucun résultat » :

| Situation | Ce qui s'affiche |
| --- | --- |
| Un tag choisi, sans abonnement, et rien de tapé | Rond avec la pastille du tag, « Aucun abonnement dans Musique », « Tu n'as encore rangé aucun abonnement dans ce tag. », bouton **Voir tous** |
| Un texte tapé qui ne trouve rien | Rond avec une loupe, « Aucun abonnement pour “ disn ” », « Vérifie l'orthographe ou essaie un autre nom. », bouton **Effacer la recherche** |

La formulation du premier cas a été choisie avec toi pendant le test, pour que l'utilisatrice comprenne que le tag est vide parce qu'elle n'y a rien rangé. Le cahier des charges et la roadmap ont été mis à jour avec ce texte.

---

## 3. Ce qui a été fait

### 3.1 La règle de recherche : `orbit/src/lib/search.ts` (nouveau)

Deux fonctions pures (doc 04), sans écran, faciles à tester.

```ts
export function nameMatches(name: string, query: string): boolean {
  const text = query.trim();
  if (!text) return true;
  for (let start = 0; start + text.length <= name.length; start++) {
    if (name.slice(start, start + text.length).localeCompare(text, 'fr', { sensitivity: 'base' }) === 0) return true;
  }
  return false;
}
```

Ligne par ligne :

- `nameMatches(name, query)` : répond `true` (oui) ou `false` (non) à la question « ce nom contient-il le texte tapé ? ».
- `query.trim()` : retire les espaces au début et à la fin. Taper `  spot  ` revient à taper `spot`.
- `if (!text) return true;` : le `!` veut dire « non ». Si le champ est vide, tout le monde passe : la recherche ne filtre rien.
- `for (let start = 0; …; start++)` : une **boucle**. Elle répète le bloc entre `{ }` en faisant avancer `start` d'une case à chaque tour (`start++` ajoute 1). On essaie le texte à chaque position du nom.
- `name.slice(start, start + text.length)` : découpe dans le nom un morceau de la même longueur que le texte tapé. Pour « Spotify » et `tify`, les morceaux essayés sont `Spot`, `poti`, `otif`, puis `tify`.
- `localeCompare(text, 'fr', { sensitivity: 'base' })` : compare le morceau au texte tapé, en français. `sensitivity: 'base'` veut dire « ne regarde que les lettres de base » : `é` = `e` et `E` = `e`. La fonction renvoie `0` quand les deux sont égaux.
- `return true` dès qu'un morceau correspond ; `return false` si aucun ne correspond.

**Exemple.** Nom « Télérama », texte tapé `tele`. Premier morceau : `Télé`. Avec `sensitivity: 'base'`, `Télé` = `tele`, donc on trouve.

**Pourquoi pas la méthode « classique » ?** Sur le web, on retire souvent les accents avec `normalize('NFD')`. La documentation de Hermes (section 1) ne la mentionne pas. Elle documente en revanche `localeCompare` sur iPhone et sur Android, et l'app s'en sert déjà pour trier par nom (doc 04). On reste donc sur ce qui est garanti.

```ts
export function filterSubscriptions<T extends Pick<Subscription, 'name' | 'tag_id'>>(
  subs: T[],
  tagId: string | null,
  query: string,
): T[] {
  return subs.filter((sub) => (!tagId || sub.tag_id === tagId) && nameMatches(sub.name, query));
}
```

- `<T extends Pick<…>>` : un générique (doc 04). La fonction accepte n'importe quelle liste dont les éléments ont au moins un nom et un tag.
- `tagId: string | null` : l'identifiant du tag choisi, ou `null` pour « Tous ».
- `subs.filter(…)` : garde les abonnements pour lesquels la règle répond oui. **L'ordre reçu est conservé** : la liste arrive déjà triée par échéance, elle le reste.
- `!tagId || sub.tag_id === tagId` : « aucun tag choisi, **ou** l'abonnement porte ce tag ». Le `||` veut dire « ou ».
- `&&` : « et ». Il faut passer le filtre de tag **et** la recherche.

### 3.2 Le champ de recherche : `orbit/src/components/search-field.tsx` (nouveau)

Un composant (doc 01) qui reçoit deux props : `value` (le texte) et `onChangeText` (la fonction à appeler à chaque lettre tapée). C'est l'accueil qui garde le texte, pour pouvoir s'en servir dans le filtre.

```tsx
<TextInput
  role="searchbox"
  aria-label="Rechercher un abonnement"
  placeholder="Rechercher un abonnement"
  enterKeyHint="search"
  autoCorrect={false}
  autoCapitalize="none"
  …
/>
```

- `role="searchbox"` : VoiceOver et TalkBack annoncent « champ de recherche ».
- `placeholder` : le texte gris affiché tant que le champ est vide.
- `enterKeyHint="search"` : la touche Entrée du clavier affiche « Rechercher ».
- `autoCorrect={false}` et `autoCapitalize="none"` : pas de correction automatique ni de majuscule imposée. Sinon le téléphone changerait `disn` en un autre mot.

La croix :

```tsx
{value ? (
  <Pressable role="button" aria-label="Effacer la recherche" onPress={() => onChangeText('')} style={styles.clear}>
    …
  </Pressable>
) : null}
```

- `{value ? ( … ) : null}` : rendu conditionnel. La croix n'existe que s'il y a du texte.
- `onPress={() => onChangeText('')}` : la toucher remplace le texte par un texte vide.
- `styles.clear` lui donne 44 × 44 points, la cible tactile minimale.

La bordure passe en foncé, plus épaisse, quand le champ est actif (`focused`), comme les autres champs de l'app.

### 3.3 L'accueil : `orbit/src/app/(app)/(tabs)/index.tsx`

**Deux états de plus.**

```tsx
const [tagFilter, setTagFilter] = useState<string | null>(null);
const [query, setQuery] = useState('');
```

- `tagFilter` : l'identifiant du tag choisi, `null` au départ (« Tous »).
- `query` : le texte de la recherche, vide au départ.

**Le calcul de la liste affichée.**

```tsx
const activeTag = tags.find((tag) => tag.id === tagFilter) ?? null;
const visible = filterSubscriptions(sortSubscriptions(subscriptions), activeTag?.id ?? null, query);
```

- `tags.find(…)` : cherche le tag choisi dans la liste des tags. Si on ne le trouve plus (il a été supprimé entre-temps), `?? null` ramène à « Tous ». Ce cas arrivera à l'étape 10.
- `sortSubscriptions(…)` : le tri habituel (doc 04), puis `filterSubscriptions(…)` : le filtre.
- Seule la liste utilise `visible`. La carte reçoit toujours `subscriptions`, la liste complète : c'est ce qui garde le total inchangé.

L'intertitre « Abonnements en pause (N) » compte maintenant les abonnements en pause **visibles**.

**La rangée des tags.**

```tsx
{tags.length > 0 ? (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} role="radiogroup" aria-label="Filtrer par tag" …>
    <Chip label="Tous" a11yLabel="Tous les abonnements" selected={!activeTag} onPress={() => setTagFilter(null)} />
    {tags.map((tag) => (
      <Chip key={tag.id} label={tag.name} a11yLabel={`Filtrer par ${tag.name}`} dotColor={tagColor(tag.color)}
        selected={activeTag?.id === tag.id} onPress={() => setTagFilter(tag.id)} />
    ))}
  </ScrollView>
) : null}
```

- `tags.length > 0 ? … : null` : la rangée n'apparaît qu'à partir du premier tag.
- `ScrollView horizontal` : la bande qui défile de gauche à droite. `showsHorizontalScrollIndicator={false}` cache la petite barre de défilement.
- `role="radiogroup"` : un groupe dont on ne choisit qu'un élément à la fois. Les puces sont des `Chip` (doc 08), qui s'annoncent « bouton radio, sélectionné ».
- `tags.map(…)` : une puce par tag.
- `selected={activeTag?.id === tag.id}` : la puce du tag choisi est mise en avant (fond foncé, texte clair).
- La rangée déborde des marges de la liste (`marginHorizontal: -space[5]`) pour que les puces glissent jusqu'au bord de l'écran, comme dans la maquette.

**Les états « aucun résultat ».** Ils passent par `ListEmptyComponent` (doc 06), qui s'affiche quand la liste est vide. Trois cas, testés dans cet ordre :

1. aucun abonnement du tout : l'état vide habituel, « Rien en orbite pour l'instant » ;
2. du texte tapé : l'état de la recherche ;
3. sinon : l'état du tag vide.

Dans les deux derniers, le bouton est posé dans une `View` avec `marginTop: space[3]` (12 points), pour l'écarter du texte. Tu l'as demandé pendant le test.

**Le clavier.**

```tsx
keyboardShouldPersistTaps="handled"
keyboardDismissMode="on-drag"
```

- `keyboardShouldPersistTaps="handled"` : clavier ouvert, toucher un tag ou la croix agit du premier coup. Sans ce réglage, le premier toucher ne ferait que fermer le clavier.
- `keyboardDismissMode="on-drag"` : faire défiler la liste ferme le clavier.

### 3.4 Petits changements

- `orbit/src/components/chip.tsx` : nouvelle prop facultative `a11yLabel`, la phrase lue par VoiceOver et TalkBack (« Filtrer par Streaming ») quand le libellé seul ne suffit pas.
- `orbit/src/constants/theme.ts` : deux tailles ajoutées dans `size`, `search: 48` (hauteur du champ) et `emptyBubble: 72` (rond des états « aucun résultat »). Elles viennent de la maquette.

---

## 4. Les règles métier appliquées

| Règle (cahier des charges) | Exemple |
| --- | --- |
| La recherche ignore majuscules et accents | `NETF` trouve « Netflix » ; `telerama` trouve « Télérama » |
| Le texte peut être n'importe où dans le nom | `sport` trouve « Salle de sport » |
| Le tag s'applique d'abord, puis la recherche | Tag Musique (Spotify, Deezer) + `dee` → Deezer seul |
| L'ordre de tri est conservé | Musique : Spotify (le 19) reste avant Deezer (le 25) |
| Le total ignore filtre et recherche | Total 282,57 € avec « Tous » comme avec « Musique » |

---

## 5. Les tests : `orbit/__tests__/search-test.ts` (nouveau)

9 tests, qui couvrent la ligne « Tests » de la roadmap :

- majuscules ignorées (`DISN` trouve « Disney+ ») ;
- accents ignorés dans les deux sens (`telerama` trouve « Télérama », `Télé` trouve « Telerama ») ;
- texte au milieu du nom (`tify` trouve « Spotify ») ;
- espaces autour ignorés, champ vide = tout passe ;
- sans tag ni texte, la liste ressort identique ;
- filtre par tag avec l'ordre conservé ;
- tag + recherche combinés ;
- « Tous » + recherche ;
- tag sans abonnement → liste vide.

---

## 6. Configuration à faire soi-même

Rien d'obligatoire. Pour tester l'état « tag vide » avant l'étape 10 (qui permettra de créer des tags dans l'app), tu as créé un tag vide dans Supabase :

1. Menu de gauche > **Table Editor** > table **tags**.
2. Sur la ligne du tag Streaming, copier la valeur de la colonne `user_id`.
3. Bouton **Insert** > **Insert row**. Un panneau s'ouvre à droite.
4. `name` : `Musique` ; `color` : `ocean` ; `user_id` : la valeur copiée.
5. Bouton **Save** en bas du panneau.

Le `user_id` doit être recopié à la main : dans le Table Editor, tu n'es pas connectée en tant qu'utilisatrice de l'app, donc la valeur par défaut `auth.uid()` (doc 02) est vide.

---

## 7. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (68 tests). Puis `npx expo start --port 8082` et la touche **i** pour le simulateur iPhone.

### Résultats (16 novembre 2026, simulateur iPhone 17)

| Test | Résultat |
| --- | --- |
| Rangée « Tous · Musique · Streaming » sous le champ de recherche | Conforme (capture) |
| Toucher un tag : la liste se filtre, la puce passe en foncé | Conforme (testé par toi) |
| Total et anneau inchangés avec le filtre (282,57 €, 11 abos) | Conforme (capture) |
| Tag Musique vide : rond, titre, texte, « Voir tous » | Conforme (capture), après changement du texte et de l'espacement |
| Recherche et état « Aucun abonnement pour … » | Validé par toi avant de passer à l'étape 10 |

---

## 8. Ce qui reste à surveiller

- **Animations** : le fond du tag actif qui glisse d'une puce à l'autre, le champ qui s'élargit au toucher, les lignes qui se réorganisent en glissant. Prévues à l'étape 17.
- **Appui long sur un tag** pour le modifier : étape 10.
- **Android** : la recherche n'a pas été retestée sur l'émulateur. `localeCompare` est documenté sur Android par Hermes, mais à vérifier à la recette (étape 19).
- **Lecteurs d'écran** : rôles et phrases en place, écoute réelle avec VoiceOver à l'étape 18.

---

## Pour aller plus loin

- `TextInput` (props `enterKeyHint`, `autoCorrect`, `autoCapitalize`) : https://reactnative.dev/docs/textinput
- `ScrollView` (`horizontal`, `keyboardShouldPersistTaps`, `keyboardDismissMode`) : https://reactnative.dev/docs/scrollview
- Rôles d'accessibilité (`searchbox`, `radiogroup`) : https://reactnative.dev/docs/accessibility
- Fonctions de texte et `Intl` disponibles dans Hermes : https://github.com/facebook/hermes/blob/main/doc/IntlAPIs.md
- `localeCompare` et l'option `sensitivity` : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare
