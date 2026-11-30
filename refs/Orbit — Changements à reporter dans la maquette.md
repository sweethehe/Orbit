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

## 2 bis. Accueil : espace autour de la recherche

Planches « 03 · Accueil » et « 06 · Tags ».

**À faire** : mettre **20 px entre la carte du total et le champ « Rechercher un abonnement »**, et **20 px entre ce champ et la rangée des tags**. Avant, il y avait 12 px. En test, le champ paraissait collé à la carte et aux tags.

## 2 ter. Fiche détail : espace avant « Prochaines échéances »

Planche « 07 · Détail d'un abonnement ».

**À faire** : mettre **20 px au-dessus et au-dessous des cartes « Coût annuel » / « Part du budget »** : entre elles et ce qui précède (la carte sombre, ou le bandeau pause / essai), puis entre elles et la carte « Prochaines échéances ». Avant, il y avait 12 px. Les autres espaces de la fiche restent à 12 px.

## 2 quater. Fiche détail : espace au-dessus des bandeaux pause et essai

Planche « 07 · Détail d'un abonnement », vignettes « En pause » et « Essai ».

**À faire** : mettre **20 px entre la carte sombre (nom et montant) et le bandeau** « En pause — exclu du total jusqu'à sa reprise. » ou le bandeau « Essai gratuit ». Avant, il y avait 12 px.

## 2 quinquies. Fiche détail : carte « Part du budget » sans budget

Planche « 07 · Détail d'un abonnement ».

**Aujourd'hui** : sans budget, la carte « Part du budget » disparaît, et « Coût annuel » prend toute la largeur.

**À faire** : garder les deux cartes côte à côte. Sans budget, la carte « Part du budget » montre, sous son libellé et à la place du pourcentage et de la barre, **« Aucun budget défini »** (Plus Jakarta Sans 600, 16 px, couleur `ink`).

Pourquoi : en test, une carte qui disparaît ne dit pas à l'utilisatrice qu'un budget existe. Le lien « Définir un budget » de la carte du total, sur l'accueil, reste le moyen d'en ajouter un. Le cahier des charges a été mis à jour. À l'étape 14, toucher cette carte mènera aussi au champ budget du profil : prévois l'état pressé de la carte.

## 2 sexies. Profil : budget invalide et enregistrement

Planche « 09 · Profil ».

- **Budget invalide** : la maquette n'a pas d'état d'erreur pour le champ « Budget mensuel ». L'app affiche sous le champ, en rouge, **« Indique un montant, par ex. 100. »** (calqué sur l'erreur du prix du formulaire), et n'enregistre pas. Ajoute cette vignette d'erreur.
- **Enregistrement** : prénom, nom et budget s'enregistrent quand on quitte le champ, sans bouton. Rien à dessiner, mais garde ce principe si tu ajoutes un état « enregistré ».
- **« Vider la liste »** : après confirmation, un toast **« Liste vidée »** avec **« Annuler »** (5 secondes) ; à ajouter à la planche des toasts.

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

**Couleurs ajoutées dans les palettes** : la maquette utilise `--hero-bg` et `--hero-ink` pour le bandeau « Prochain prélèvement » de la fiche détail, mais ton `theme.ts` ne les contient pas.

```ts
// clair
heroBg: '#bfe36b',
heroInk: '#14152b',
// sombre
heroBg: '#262d1c',
heroInk: '#d3e5a6',
// les deux thèmes : fond du bouton « Annuler » d'un toast (la maquette l'écrit en dur dans .toast-act)
toastAction: 'rgba(201,223,148,0.14)',
toastActionPressed: 'rgba(201,223,148,0.28)',
```

**Tailles ajoutées dans `size`** :

```ts
search: 48,        // champ « Rechercher un abonnement »
emptyBubble: 72,   // rond des états « aucun résultat »
dialogAction: 48,  // boutons Annuler / Supprimer d'une fenêtre de confirmation
swatch: 32,        // rond de couleur de la feuille du tag
detailTile: 56,    // icône de l'abonnement dans la fiche détail
toast: 60,         // hauteur minimale d'un toast
swipeAction: 96,   // largeur des panneaux « Supprimer » et « Pause » d'une ligne glissée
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

## 7. État hors-ligne et bandeau « Pas de connexion »

Planches « 04 · Les cinq états de la liste », « 07 · Détail d'un abonnement » et Statistiques. Ajouté le 27 nov. (étape 18), exigé par la checklist du projet final.

**À faire** :

- **État hors-ligne**, à la place de l'état « Erreur », quand le téléphone n'a pas de réseau : icône de Wi-Fi barré (56 px, `ink-muted`), titre **« Pas de connexion »** (style des titres d'état), texte **« Vérifie ton Wi-Fi ou tes données mobiles. Orbit se met à jour dès que le réseau revient. »** (`ink-muted`, centré), bouton **« Réessayer »**. Accueil, Statistiques et fiche détail.
- **État « Erreur »** (serveur) : le texte sous le titre devient **« Le serveur ne répond pas. Réessaie dans un instant. »**. Pas d'icône.
- **Bandeau** sous le titre de l'Accueil, des Statistiques et de la fiche, quand des données sont déjà affichées et que le réseau coupe : fond `warningSoft`, rayon `md`, icône de Wi-Fi barré (18 px) et textes en `warning`, **« Pas de connexion »** (Plus Jakarta Sans 700, 13 px) puis **« Tu vois tes dernières données chargées. »** (12 px). Hauteur minimale 44 px.
- **Toast** d'échec sans réseau : **« Pas de connexion »** / **« Rien n'a été enregistré, réessaie une fois connecté. »**, avec « Réessayer », au style du toast d'erreur.
- `theme.ts` : `size.stateIcon: 56` et `size.bannerIcon: 18`.

---

## Ce qui ne change pas

Tout le reste de la maquette est la référence de l'app, y compris l'aperçu redessiné de la feuille du tag, le contour `cardBorder` des cartes en sombre et la ligne « Rien de prélevé dans les 7 jours » de la carte du total.
