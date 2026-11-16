# Orbit — Changements à reporter dans la maquette

16 novembre 2026

Tu as produit la maquette Orbit (`Orbit — Maquettes.html`) et le fichier `theme.ts`. Pendant le développement de l'app (React Native + Expo), quelques décisions ont été prises après tests sur iPhone et Android. Elles sont dans l'app et dans le cahier des charges, mais pas encore dans la maquette.

Intègre-les dans la maquette et dans le `theme.ts` que tu fournis. Ne change rien d'autre. Garde le tutoiement, les jetons existants et les deux thèmes (clair et sombre) pour chaque écran touché.

---

## 1. Accueil : état « tag sans abonnement »

Planches concernées : « 04 · Les cinq états de la liste » (« Aucun résultat · tag », scénario `dash-filter-empty`) et « 06 · Tags ».

**Aujourd'hui dans la maquette** : le rond avec la pastille du tag, le texte « Rien dans cette catégorie pour l'instant. », puis le bouton « Voir tous ». Il n'y a pas de titre.

**À faire** :

- Ajouter un titre sous le rond, dans le même style que celui de l'état « Aucun abonnement pour “ … ” » (Space Grotesk 600, centré) : **« Aucun abonnement dans Musique »**, où « Musique » est le nom du tag choisi.
- Remplacer le texte par **« Tu n'as encore rangé aucun abonnement dans ce tag. »** (Plus Jakarta Sans, couleur `ink-muted`, centré).
- Le bouton « Voir tous » ne change pas.

Pourquoi : en test, l'ancien texte ne disait pas clairement que le tag est vide parce que l'utilisatrice n'y a encore rien rangé. Le cahier des charges a été mis à jour avec ces deux textes.

## 2. Accueil : espace au-dessus des boutons des états « aucun résultat »

Planche « 04 · Les cinq états de la liste », états « Aucun résultat · tag » et « Aucun résultat · recherche ».

**À faire** : mettre **24 px entre le dernier texte et le bouton** (« Voir tous », « Effacer la recherche »). Les autres éléments gardent 12 px entre eux. En test, le bouton était trop collé au texte.

## 3. Feuille du tag : fenêtre « Supprimer le tag »

Planche « 06 · Tags », vignette « Supprimer le tag ».

**Aujourd'hui** : « 1 abonnement passera sans tag. Ils restent dans Orbit. » (pluriel même pour un seul abonnement).

**À faire** : accorder la deuxième phrase.

| Nombre d'abonnements qui portent le tag | Texte |
| --- | --- |
| 0 | « Aucun abonnement n'utilise ce tag. » |
| 1 | « 1 abonnement passera sans tag. Il reste dans Orbit. » |
| 2 ou plus | « 3 abonnements passeront sans tag. Ils restent dans Orbit. » |

Le titre (« Supprimer « Streaming » ? ») et les boutons (« Annuler », « Supprimer ») ne changent pas.

## 4. Feuille du tag : hauteur maximale

Planche « 06 · Tags », vignettes « Nouveau tag » et « Modifier le tag ».

Avec le nouvel aperçu (encadré pointillé, puce et ligne d'exemple), la feuille dépasse la hauteur d'un petit écran (720 × 1280, Android) quand le clavier est ouvert.

**Règle appliquée dans l'app** : la feuille fait au plus **94 % de la hauteur de l'écran**. Au-delà, la partie centrale (nom, couleurs, aperçu) défile. L'en-tête (poignée, titre, croix) et le pied (« Créer le tag » / « Enregistrer », « Supprimer le tag ») restent fixes.

**À faire** : ajouter une vignette « Nouveau tag · clavier ouvert » qui montre ce cas, dans la planche 06 ou dans la planche « 11 · Android ».

## 5. Accessibilité des puces de tag

Prototype interactif et planche « 06 · Tags ».

**Aujourd'hui** : le nom accessible d'une puce est « Filtrer par Streaming. Appui long pour modifier le tag ».

**Dans l'app** : le nom accessible est **« Filtrer par Streaming »**. La modification passe par une **action d'accessibilité nommée « Modifier le tag »**, que VoiceOver et TalkBack proposent dans leur menu d'actions. Un lecteur d'écran ne fait pas d'appui long, donc lui indiquer cet appui ne l'aide pas.

**À faire** : reprendre ce libellé et cette action dans les annotations d'accessibilité.

## 6. `theme.ts` : partir de la version de l'app

Le `theme.ts` fourni avec la maquette du 16 novembre est plus ancien que celui de l'app. Repris tel quel, il casserait l'app. Les deux nouveautés ont été reprises dans l'app : `cardBorder` (transparent en clair, `#2c2e38` en sombre) et `surfaceRaised` sombre à `#1d1e27`.

**À faire** : pour toute prochaine version, garde en plus des tiens les éléments suivants, qui existent dans l'app.

**Commentaire d'en-tête** : les composants lisent les couleurs via `useTheme()`, défini dans `src/hooks/use-theme.tsx`. Le fichier `ThemeProvider.tsx` n'existe pas.

**Tailles ajoutées dans `size`** :

```ts
search: 48,        // champ « Rechercher un abonnement »
emptyBubble: 72,   // rond des états « aucun résultat »
dialogAction: 48,  // boutons Annuler / Supprimer d'une fenêtre de confirmation
swatch: 32,        // rond de couleur de la feuille du tag
```

**Fonction ajoutée après `tagColor`** :

```ts
/** Couleur proposée pour un nouveau tag : la première pas encore prise, sinon indigo. */
export const firstFreeTagColor = (used: string[]): TagColorId =>
  (Object.keys(tagColors) as TagColorId[]).find((id) => !used.includes(id)) ?? 'indigo';
```

**Durées `motion` complètes**, alignées sur le cahier des charges. Ta version les a perdues, et elle met `splashOrbit` à 1200 ms alors que le cahier demande 4 s par tour.

```ts
export const motion = {
  press: 120, pressScale: 0.97,
  toggle: 200, tagSlide: 200, toastIn: 200, toastLife: 5000,
  row: 250, rowStagger: 40, rowStaggerMax: 8,
  badgePop: 300, splashFade: 300, themeFade: 300, dialogIn: 200,
  periodSwitch: 400, saveCheck: 400,
  counter: 600, budgetBar: 600, rings: 700, lockClose: 600,
  busyOrbit: 1200, skeletonShimmer: 1200, emptyOrbit: 8000,
  // Lancement (maquette) : anneau 4 s par tour, satellite du logo 1,6 s, sortie à 3,4 s.
  splashOrbit: 4000, splashSatellite: 1600, splashExitAt: 3400, splashMax: 8000,
  // Présentation et verrouillage (maquette).
  onboardingEnter: 500, onboardingFloat: 5000, onboardingDrop: 700, onboardingFill: 1200,
  demoSwipe: 4200, pressRing: 1600, faceScan: 1800, facePulse: 2400,
} as const;
```

---

## Ce qui ne change pas

Tout le reste de la maquette est la référence de l'app, y compris l'aperçu redessiné de la feuille du tag, le contour `cardBorder` des cartes en sombre et la ligne « Rien de prélevé dans les 7 jours » de la carte du total.
