# Étape 21 — Audit UI/UX et accessibilité

## En une phrase

Cette étape vérifie qu'Orbit reste utilisable par tout le monde : avec un lecteur d'écran, avec un texte agrandi, avec « Réduire les animations », et avec des couleurs assez contrastées. Elle couvre l'exigence « Accessibilité de base » de la checklist du projet final, et la section « Exigences UI/UX et accessibilité » du cahier des charges.

---

## 1. Les notions à connaître

**Lecteur d'écran.** Un programme du téléphone qui lit l'écran à voix haute, pour les personnes qui ne voient pas ou mal. Sur iPhone, il s'appelle **VoiceOver** ; sur Android, **TalkBack**. On ne touche plus les boutons directement : on fait glisser un doigt pour passer d'un élément à l'autre, le téléphone le lit, puis on touche deux fois pour l'activer.

**Élément accessible.** Une « case » que le lecteur d'écran peut atteindre. Chaque bouton en est une. Un bloc de texte peut en être une aussi. Si une carte contient trois textes, le lecteur d'écran s'arrête trois fois, sauf si on regroupe la carte en un seul élément avec `accessible`.

**Rôle (`role`).** Ce qu'est l'élément : un bouton (`button`), un lien (`link`), un titre (`heading`), une case à cocher (`checkbox`), un interrupteur (`switch`), un bouton radio (`radio`, un choix parmi plusieurs), un onglet (`tab`). Le lecteur d'écran dit le rôle après le nom : « Supprimer, bouton ».

**Libellé (`aria-label`).** La phrase lue à la place du contenu. Un bouton qui ne montre qu'une icône « + » a besoin d'un libellé, sinon le lecteur d'écran ne sait pas quoi dire. Sans libellé, React Native fabrique la phrase en mettant bout à bout les textes contenus dans l'élément.

**État.** Ce qui change sur un élément : coché ou non (`aria-checked`), sélectionné (`aria-selected`), désactivé (`aria-disabled`), occupé (`aria-busy`). Le lecteur d'écran le dit : « Sombre, bouton radio, coché ».

**Cacher au lecteur d'écran (`aria-hidden`).** L'élément reste dessiné, mais le lecteur d'écran ne le lit pas, ni rien de ce qu'il contient. Utile pour une illustration décorative, ou un élément invisible. Dans React Native 0.88, `aria-hidden` règle les deux systèmes d'un coup (lu dans `View.js`).

**Fenêtre modale (`aria-modal`, iOS).** Dit à VoiceOver : « tant que cette fenêtre est là, ignore ce qu'il y a derrière ». Sans ça, on pouvait sortir de la fenêtre « Supprimer Netflix ? » et lire la fiche cachée dessous.

**Action d'accessibilité (`accessibilityActions`).** Une action proposée par le lecteur d'écran sur un élément, à la place d'un geste. Glisser une ligne est impossible avec VoiceOver : on choisit l'action « Supprimer » dans une liste. Analogie : le menu clic droit d'un ordinateur.

**Annonce (`announceForAccessibility`).** Une phrase que l'app fait lire tout de suite, sans que la personne ait touché quoi que ce soit. Les toasts et l'état « Pas de connexion » s'annoncent ainsi.

**Texte agrandi et `fontScale`.** Dans les réglages du téléphone, on peut grossir le texte de toutes les apps. React Native donne ce réglage sous forme d'un nombre, `fontScale`, qui multiplie chaque taille de police :

| Réglage iOS | `fontScale` |
| --- | --- |
| Normal (par défaut) | 1 |
| Plus grande taille standard (curseur tout à droite) | 1,353 |
| Tailles « Accessibilité » (option « Police plus grande ») | 1,786 à 3,571 |
| Android, maximum | 2 |

Ces valeurs viennent du code de React Native lui-même (`node_modules/react-native/React/CoreModules/RCTAccessibilityManager.mm`). Exemple : un titre de 28 points, à 3,571, mesure 100 points. C'est plus large que le mot « abonnements » ne peut l'être sur un écran de 402 points : le mot se coupait en deux.

**`maxFontSizeMultiplier`.** Un plafond posé sur un texte : il grossit avec le réglage, mais pas au-delà de ce multiplicateur. Analogie : une étagère, le livre peut grandir jusqu'à la planche du dessus. Il passe d'un texte à un texte placé dedans, pas à travers une boîte (`View`).

**`adjustsFontSizeToFit`.** Avec `numberOfLines={1}`, le texte se réduit pour tenir sur sa ligne au lieu d'être coupé par « … ».

**`useWindowDimensions`.** Un hook de React Native qui donne la taille de l'écran et `fontScale`, et qui **redessine l'écran dès que le réglage change**, sans relancer l'app (doc React Native).

**Contraste.** L'écart de luminosité entre un texte et son fond, de 1:1 (identique) à 21:1 (noir sur blanc). Les règles d'accessibilité du web (WCAG), reprises par le cahier des charges, demandent au moins **4,5:1** pour du texte, et **3:1** pour un élément qui n'est pas du texte (bordure d'un champ).

**`hitSlop`.** Une marge invisible autour d'un bouton, qui agrandit la zone qu'on peut toucher sans agrandir le dessin. Une puce de 40 points avec 2 points de chaque côté se touche sur 44 points.

---

## 2. L'état des lieux

Avant de corriger, j'ai lu tout le code, écran par écran, la documentation officielle (React Native : Text, TextInput, Accessibility, AccessibilityInfo, View, useWindowDimensions ; Reanimated : accessibilité et `useReducedMotion`), et mesuré les contrastes.

**Ce qui était déjà en place**

- Libellés des boutons-icônes : « Ajouter un abonnement » (+), « Retour », « Fermer », « Effacer la recherche », « Afficher le mot de passe ».
- Ligne d'abonnement lue d'une traite (« Netflix, 13,49 € par mois, prélevé demain »), avec les actions « Mettre en pause » / « Reprendre » et « Supprimer ».
- Toasts et état hors-ligne annoncés.
- Interrupteurs, cases à cocher, choix de couleur et filtres avec leur rôle et leur état.
- Cibles de 44 points, `hitSlop` sur les puces.
- Aucun code couleur hexadécimal hors de `theme.ts`.
- Toutes les animations respectent « Réduire les animations ».

**Ce qui n'allait pas**

| Problème | Où | Effet |
| --- | --- | --- |
| Total en `numberOfLines={1}` | carte du total | « 9.. » avec le texte agrandi |
| Badge sans place réservée, montant qui garde sa largeur | ligne d'abonnement | « Demain » écrit lettre par lettre |
| Libellés des onglets libres de grossir | barre d'onglets | libellés qui se chevauchent |
| Trois options sur une ligne | Auto / Clair / Sombre | « Sombre » coupé |
| Titre et sélecteur de 168 points sur une ligne | Statistiques | « Statistiques » coupé en deux |
| Hauteurs fixes (`height`) | champs, puces, bouton « Choisir une date », bouton de la présentation | texte coupé en haut et en bas |
| Contenu qui ne défile pas | feuilles d'autorisation, écran verrouillé, présentation, fenêtre de confirmation | boutons poussés hors de l'écran |
| Barre d'onglets sans `tablist` | barre d'onglets | les onglets ne sont pas présentés comme un groupe |
| Panneaux « Pause » et « Supprimer » lus | chaque ligne | deux boutons invisibles lus avant chaque ligne |
| Total, anneau, cartes chiffrées lus en morceaux | accueil, détail, statistiques, profil | « 7 », puis « abos » ; « 67,58 € », puis « / mois » |
| Carte « Part du budget » `disabled` | détail | annoncée « estompée » |
| Puces « Populaires » en `radio` | formulaire | annoncées comme un choix non coché au lieu d'un bouton |
| Écrans voisins de la présentation lisibles | présentation | VoiceOver lisait les titres des 4 autres écrans |
| Fond assombri touchable lu en premier | feuilles | « Fermer » / « Plus tard » lu sur tout l'écran avant le titre |
| Confirmation hors `Modal` | fiche détail | pas de fondu, et la fiche restait lisible derrière |
| Confirmation de suppression du tag | feuille du tag | la feuille restait lisible derrière |
| Intertitres sans `role="heading"` | accueil, statistiques | on ne peut pas sauter d'un titre à l'autre |
| Commentaire faux | `home-skeleton.tsx` | annonçait un reflet animé qui n'existe pas |

**Contrastes** : tous les textes passent (partie 6). **Aucune couleur de la maquette n'a été changée.**

---

## 3. Tous les points d'accessibilité d'Orbit

Ce tableau rassemble ce qui était éparpillé dans les docs 06, 08b, 09, 10, 12, 14, 15, 16, 16b, 18, 19 et 20. Il sert pour le README et la soutenance.

| Point | Ce que ça fait | Fichiers | Doc |
| --- | --- | --- | --- |
| Rôle et libellé de chaque bouton | « Ajouter un abonnement, bouton » ; les boutons-icônes ont un `aria-label` | `button.tsx`, `index.tsx` (+), `[id].tsx` (Retour), `subscription-form.tsx` et `tag-sheet.tsx` (Fermer), `search-field.tsx`, `text-field.tsx` (œil) | 06, 08, 21 |
| Ligne lue d'une traite | « Netflix, 13,49 € par mois, prélevé demain » (`spokenLabel`, testée) | `lib/billing.ts`, `subscription-row.tsx` | 08b, 12 |
| Blocs lus d'une traite | total, anneau, « 7 prochains jours », montant du détail, coût annuel, part du budget, échéances, rappels, « Le plus cher », économies, chiffres du profil | `total-card.tsx`, `[id].tsx`, `statistics.tsx`, `profile.tsx` | 21 |
| Actions sans geste | « Mettre en pause » / « Reprendre » et « Supprimer » sur chaque ligne ; « Modifier le tag » sur chaque tag (à la place de l'appui long) ; boutons de la fiche détail | `swipeable-row.tsx`, `subscription-row.tsx`, `chip.tsx`, `tag-filter-row.tsx`, `[id].tsx` | 10, 12 |
| Panneaux de glissement cachés | les panneaux invisibles ne sont pas lus | `swipeable-row.tsx` | 21 |
| États annoncés | onglet sélectionné, interrupteurs activés, cases cochées, filtre et option cochés, bouton désactivé ou occupé | `tab-bar.tsx`, `profile.tsx`, `subscription-form.tsx`, `chip.tsx`, `segmented-control.tsx`, `tag-sheet.tsx`, `button.tsx`, `confirm-dialog.tsx` | 08b, 14, 21 |
| Bons rôles | `tablist` / `tab`, `switch`, `checkbox`, `radio`, `link`, `searchbox`, `heading`, `alert`, `dialog` ; puces d'action en `button` | tous les écrans ; `chip.tsx` | 21 |
| Titres (`heading`) | chaque écran a un titre ; intertitres de l'accueil, des statistiques, du profil, des états vides | écrans, `load-failure.tsx` | 08b, 21 |
| Ordre de lecture | écrans cachés de la présentation, fond des feuilles, écran sous une fenêtre ou le splash : non lus | `onboarding.tsx`, `tag-sheet.tsx`, `permission-sheet.tsx`, `confirm-dialog.tsx`, `use-splash.tsx` | 20, 21 |
| Annonces | toasts, état et bandeau « Pas de connexion » ; la phrase « Ton total passera à… » sur Android (`aria-live`) | `toast.tsx`, `load-failure.tsx`, `subscription-form.tsx` | 12, 18 |
| Zones de 44 points | boutons 44 × 44 au moins, lignes de 64, « + » de 60, champs de 52, boutons de fenêtre de 48 | `theme.ts` (`size`), tous les composants | 01, 21 |
| `hitSlop` | puces de 40 et 36 points, œil du mot de passe, bouton du toast | `theme.ts` (`hitSlop`), `chip.tsx`, `text-field.tsx`, `toast.tsx` | 09, 12 |
| Pas seulement la couleur | rappel : le texte dit « Demain », « Dans 3 jours » ; budget : « 12,00 € au-dessus de ton budget » et une icône ; essai : « Essai » et les jours restants ; en pause : badge et « exclu du total » | `subscription-row.tsx`, `total-card.tsx`, `[id].tsx` | 08b, 14 |
| Contrastes | tous les textes à 4,5:1 au moins, en clair et en sombre ; bordures des champs à 3:1 | `theme.ts` | 01, 18, 21 |
| Texte agrandi | correct jusqu'à la plus grande taille standard ; au-delà, éléments l'un sous l'autre, rien de coupé ; gros chiffres plafonnés | `theme.ts` (`textScale`), `use-large-text.ts`, `app-text.tsx` et 20 composants (partie 4) | 16b, 21 |
| Réduire les animations | mouvements remplacés par des fondus, boucles arrêtées, compteurs à leur valeur, écran 3 de la présentation fixe | `lib/animations.ts`, `use-loop.ts`, `use-count-up.ts`, `use-sheet-motion.ts` et chaque composant animé | 20, 21 |
| Retour visuel à la pression | fond plus foncé ou réduction à 97 % | composants | 01, 20 |
| Confirmation des actions destructrices | fenêtre de confirmation, puis toast « Annuler » | `confirm-dialog.tsx`, `toast.tsx` | 12, 14, 17 |

---

## 4. Ce qui a été fait

### 4.1 Les plafonds : `orbit/src/constants/theme.ts`

```ts
export const textScale = {
  // Plafond des gros chiffres posés dans une forme de taille fixe (total, anneaux, calendrier) ;
  // au-delà, les éléments côte à côte passent l'un sous l'autre (useLargeText).
  standardMax: 1.353,
  // Plafond de tous les textes : le maximum d'Android. Au-delà, un mot comme « prélèvements »
  // ne tenait plus sur la largeur de l'écran et se coupait en deux.
  max: 2,
  // Plafond des grands titres (titleXl, titleLg), comme le grand titre d'iOS (34 → 60 points) :
  // « Mes abonnements » se coupait en « abonne / ments ».
  title: 1.75,
  // Textes des illustrations (présentation) : un dessin ne grandit pas.
  illustration: 1,
} as const;
```

- `export const textScale = { … }` : un objet de réglages, rangé avec les autres valeurs du design system, parce que la règle du projet veut toutes les tailles dans `theme.ts`.
- `standardMax: 1.353` : la plus grande taille standard d'iOS. Elle sert deux fois : comme plafond des gros chiffres, et comme seuil au-delà duquel la mise en page change.
- `max: 2` : aucun texte ne grossit plus que le double. C'est le maximum d'Android ; iOS va jusqu'à 3,571.
- `title: 1.75` : les grands titres grossissent un peu moins. Apple fait pareil : son grand titre passe de 34 à 60 points au maximum, soit ×1,76.
- `as const` : ces valeurs ne changent jamais.

**Pourquoi ces plafonds ?** On a regardé l'app à 3,571 dans le simulateur. Le titre de 28 points devenait large de 100 points, et le mot « abonnements » ne tenait plus sur la largeur de l'écran : iOS le coupait en « abonne / ments ». Exemple chiffré : une lettre de Space Grotesk fait environ 0,59 fois la taille de la police. « abonnements » fait 11 lettres, donc 6,5 fois la taille. L'écran laisse 362 points (402 moins deux marges de 20). La taille maximale est donc 362 ÷ 6,5 ≈ 55 points. Pour un titre de 28, ça donne 55 ÷ 28 ≈ 1,97 ; avec 1,75, il mesure 49 points, ce qui laisse de la marge.

### 4.2 Savoir si le texte est très agrandi : `orbit/src/hooks/use-large-text.ts` (nouveau)

```ts
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale > textScale.standardMax;
}
```

- `useWindowDimensions()` : le hook de React Native qui donne `fontScale`. Il redessine le composant quand le réglage change.
- `> textScale.standardMax` : vrai seulement **au-delà** de la plus grande taille standard. Jusqu'à 1,353 compris, l'écran garde la mise en page de la maquette.
- `: boolean` : la fonction rend vrai ou faux.

Pourquoi un hook à part ? Une douzaine d'écrans et de composants posent la même question. Une seule fonction, c'est un seul seuil à changer.

### 4.3 Le plafond par défaut : `orbit/src/components/app-text.tsx`

```tsx
export const MaxTextScale = createContext<number | undefined>(undefined);

export function AppText({ variant = 'body', color, style, maxFontSizeMultiplier, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const zoneMax = use(MaxTextScale);
  const variantMax = variant === 'titleXl' || variant === 'titleLg' ? textScale.title : textScale.max;
  return (
    <Text
      style={[type[variant], { color: color ?? colors.ink }, style]}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? zoneMax ?? variantMax}
      {...rest}
    />
  );
}
```

- `createContext<number | undefined>(undefined)` : un **contexte** (guide, 2.8), c'est-à-dire une valeur partagée avec tout ce qui est placé dedans. Ici, un plafond pour une zone entière. Pourquoi ? `maxFontSizeMultiplier` ne traverse pas les boîtes (`View`). Le centre d'un anneau ou une illustration contient des textes dans des boîtes : le contexte leur transmet le plafond.
- `use(MaxTextScale)` : lit le plafond de la zone, s'il y en a un.
- `variantMax` : 1,75 pour les grands titres, 2 pour le reste. `? :` choisit l'un ou l'autre.
- `maxFontSizeMultiplier ?? zoneMax ?? variantMax` : `??` veut dire « sinon ». On prend le plafond donné au texte lui-même ; sinon celui de la zone ; sinon celui de la variante.

Utilisation, dans `tag-ring.tsx` : `<MaxTextScale value={textScale.standardMax}>{children}</MaxTextScale>`. Tout ce qui est au centre de l'anneau (« 7 abos », « 67,58 € par mois ») est plafonné d'un coup.

### 4.4 Le total : `orbit/src/components/total-card.tsx`

```tsx
          <AppText
            variant="amountHero"
            color={colors.onNight}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={textScale.standardMax}>
```

- `numberOfLines={1}` : une seule ligne.
- `adjustsFontSizeToFit` : si le montant ne tient pas, sa police se réduit, au lieu de « 9.. ».
- `maxFontSizeMultiplier={textScale.standardMax}` : 52 points × 1,353 = 70 points au plus.

Au-delà de 1,353, l'anneau passe sous le total (`large && styles.topStacked`, avec `flexDirection: 'column'`), et le total prend toute la largeur. La colonne du total est un seul élément accessible : « Total mensuel : 67,58 €, soit 810,96 € par an ». Le montant qui défile n'est plus lu pendant son défilement.

### 4.5 Côte à côte, puis l'un sous l'autre

Le principe est le même partout : `const large = useLargeText();`, puis `style={[styles.row, large && styles.stacked]}`. `large && x` donne `x` quand `large` est vrai, et rien sinon. React Native ignore un style vide.

| Où | Côte à côte (normal) | L'un sous l'autre (au-delà de 1,353) |
| --- | --- | --- |
| Ligne d'abonnement | nom à gauche, montant à droite | montant sous le nom ; le nom passe à la ligne au lieu de finir par « … » |
| Carte du total | total et anneau ; « 7 prochains jours » et sa somme | anneau sous le total ; somme sous la phrase |
| Sélecteur à segments | options sur une ligne | une option par ligne (Auto, Clair, Sombre ; Mois, Année ; Mensuel, Annuel) |
| Statistiques | titre et Mois / Année ; anneau et légende ; « Le plus cher » et son montant | l'un sous l'autre |
| Fiche détail | « Coût annuel » et « Part du budget » ; boutons du pied | l'un sous l'autre |
| Formulaire | Prix et Fréquence | l'un sous l'autre |
| Inscription, Profil | Prénom et Nom ; avatar et nom | l'un sous l'autre |
| Fenêtre de confirmation | Annuler et Supprimer | Supprimer au-dessus d'Annuler |

Exemple, la ligne d'abonnement (`subscription-row.tsx`) :

```tsx
  // À droite de la ligne ; sous le nom quand le texte est très agrandi.
  const amount = (
    <View style={large ? styles.amountStacked : styles.amount}>
      <AppText variant="amount" color={paused ? colors.inkMuted : colors.ink}>
        {formatEuro(subscription.price)}
      </AppText>
      <AppText variant="caption" color={colors.inkMuted}>
        {subscription.billing_cycle === 'monthly' ? '/ mois' : '/ an'}
      </AppText>
    </View>
  );
```

- `const amount = ( … )` : le bloc du montant est préparé une fois, rangé dans une constante. Il est ensuite placé à droite (`{large ? null : amount}`) ou sous le nom (`{large ? amount : null}`).
- La cause du « Demain » vertical : à 3,571, le montant « 13,49 € » prenait plus de 200 points. Il ne restait que 60 points pour le nom et le badge, et le badge s'écrivait lettre par lettre. Avec le montant dessous, le nom et le badge ont toute la largeur. En plus, la ligne du badge peut passer à la ligne (`flexWrap: 'wrap'`), et le badge ne rétrécit plus (`flexShrink: 0`).

Pourquoi un seuil plutôt que de toujours empiler ? Le cahier des charges demande la maquette jusqu'à la plus grande taille standard. Empiler toujours aurait changé l'écran de tout le monde.

### 4.6 Hauteurs minimales et contenus qui défilent

- `height: 52` devient `minHeight: 52` : le champ fait au moins 52 points, et grandit avec son texte. Fait sur les champs, la recherche, le bouton de date, les puces, l'aperçu du tag, le bouton de la présentation, la barre du haut de la fiche et de la présentation.
- Le fond foncé du tag actif (`tag-filter-row.tsx`) prenait 40 points de haut. Il prend maintenant la hauteur mesurée de la puce.
- La fiche détail mesure son pied (`onLayout`). La fin de la fiche et le toast restent au-dessus, même quand les boutons sont empilés.
- Le « + » de l'accueil monte au-dessus du toast de toute la hauteur mesurée du toast (`toast.tsx` la partage avec `height`).
- `ScrollView` ajouté dans la feuille d'autorisation, l'écran verrouillé, chaque écran de la présentation et la fenêtre de confirmation. Sur l'écran verrouillé, `flexGrow: 1` garde la mise en page de la maquette (bouton en bas) quand tout tient.
- Au-delà de 1,353, la présentation retire son illustration : elle est décorative et déjà cachée au lecteur d'écran, et elle laisse sa place au texte. Ses propres textes ne grossissent pas (`textScale.illustration`, 1) : c'est un dessin.

### 4.7 Ce qui reste plafonné, et pourquoi

| Texte | Plafond | Raison |
| --- | --- | --- |
| Total, montant du détail, économies | 1,353 | gros chiffres décoratifs ; le total se réduit en plus pour tenir |
| Centre des anneaux | 1,353, et réduit pour tenir | posé dans un cercle de taille fixe |
| Chiffres et lettres du calendrier | 1,353 | posés dans des ronds de 28 points ; le lecteur d'écran lit la date complète |
| Initiale de l'icône, initiales du profil | 1,353 | posées dans une tuile de 44 ou un rond de 56 points |
| Libellés des onglets | 1,353, et réduits pour tenir | trois libellés sur une ligne ; la barre native d'iOS ne grossit pas non plus ses libellés |
| Splash, nom « Orbit » | 1,353 | écran de 3,7 secondes, reprend l'image du splash natif |
| Recherche | 1,353 | un champ d'une ligne ne passe pas à la ligne : « Rechercher un abonnement » finissait par « … » ; son nom est lu en entier |
| E-mail du profil | réduit pour tenir | une adresse est un seul mot ; elle était coupée en « exemp / le.com » |
| Grands titres | 1,75 | un mot doit tenir sur la largeur de l'écran (4.1) |
| Tout le reste | 2 | même raison, pour le texte courant |

### 4.8 Le lecteur d'écran

**Panneaux de glissement cachés** (`swipeable-row.tsx`) :

```tsx
    // aria-hidden : invisible tant que la ligne est fermée, le panneau n'est pas lu ; les lecteurs d'écran
    // passent par les actions de la ligne (« Mettre en pause », « Supprimer »).
    <AnimatedPressable aria-hidden onPress={onPress} style={[styles.action, { backgroundColor: colors.lime }, revealStyle]}>
```

`aria-hidden` seul vaut `aria-hidden={true}`. Les panneaux sont posés sous chaque ligne, même fermée. VoiceOver les lisait donc avant et après chaque abonnement. Les mêmes actions passent déjà par la ligne :

```tsx
        accessibilityActions={[
          ...(canPause ? [{ name: 'pause', label: paused ? 'Reprendre' : 'Mettre en pause' }] : []),
          { name: 'delete', label: 'Supprimer' },
        ]}
```

- `[ … ]` : une liste d'actions. `...( … )` « déballe » une liste dans une autre (guide, 1.5) : l'action de pause n'est ajoutée que si `canPause` est vrai (pas pour un essai).

**Groupe d'onglets** (`tab-bar.tsx`) : `role="tablist"` sur la barre, `role="tab"` et `aria-selected` sur chaque onglet.

**Puces** (`chip.tsx`) :

```tsx
      role={selected === undefined ? 'button' : 'radio'}
      aria-checked={selected}
```

Une puce qui reçoit `selected` est un choix (« Streaming, bouton radio, coché »). Une puce sans `selected`, comme « Netflix » des Populaires ou « Nouveau tag », fait une action : c'est un bouton.

**Fenêtre de confirmation** (`confirm-dialog.tsx`) :

```tsx
    // aria-modal (iOS) : VoiceOver ne lit que la fenêtre, pas l'écran posé dessous.
    <View aria-modal style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: colors.scrim }]}>
```

En plus, la fiche détail l'affiche maintenant dans une `Modal`, comme l'accueil et le profil : fondu du fond, et le système isole la fenêtre (TalkBack compris). Dans la feuille du tag, la feuille est cachée (`aria-hidden={confirming}`) pendant la confirmation.

**Présentation** (`onboarding.tsx`) :

```tsx
            // aria-hidden : le lecteur d'écran ne lit que l'écran affiché, pas ceux posés à côté.
            // ScrollView : avec un texte agrandi, le texte de l'écran défile au lieu d'être coupé.
            <ScrollView
              key={pageStep}
              aria-hidden={pageIndex !== index}
```

`pageIndex !== index` : vrai pour tous les écrans sauf celui affiché. `!==` veut dire « différent de ».

**Fond des feuilles** : le fond assombri qu'on touche pour fermer est caché (`aria-hidden`). Il couvrait tout l'écran et était lu en premier ; la feuille a déjà son bouton « Fermer » ou « Plus tard ».

**Lecture d'une traite** : `accessible` et un `aria-label` sur le total, l'anneau (« 7 abonnements »), « 5 prélèvements dans les 7 jours : 147,49 € », le montant du détail (« 13,49 € par mois »), « Coût annuel : 161,88 € », chaque échéance, la ligne « Rappels », « Le plus cher », « Tes économies » et les trois chiffres du profil.

**« Part du budget »** (`[id].tsx`) : avec un budget, la carte ne se touche pas. Elle était `disabled`, et le lecteur d'écran l'annonçait « estompée ». Elle n'a plus d'`onPress` : elle est lue normalement, et ne réagit pas.

**Titres** : `role="heading"` ajouté sur « Prochains prélèvements », les titres des états vides et « Aucun abonnement pour… ». Avec VoiceOver, le rotor « Titres » permet de sauter d'un titre à l'autre.

### 4.9 Réduire les animations

Vérifié fichier par fichier : chaque animation lit `useReducedMotion()` ou laisse Reanimated la couper (`ReduceMotion.System`, le réglage par défaut). Rien à corriger.

| Animation | Avec « Réduire les animations » | Où |
| --- | --- | --- |
| Liste en cascade, toast, éléments de la présentation | fondu sans montée (`riseIn`) | `lib/animations.ts` |
| Ligne qui change de place | saute à sa place (`rowLayout` rend `undefined`) | `lib/animations.ts` |
| Boucles (splash, verrouillage, illustrations, état vide, planète du bouton) | arrêtées (`useLoop`) | `use-loop.ts`, `animated-splash.tsx`, `orbit-illustration.tsx` |
| Total et montants | valeur directe | `use-count-up.ts` |
| Anneaux | apparaissent entiers, en fondu | `tag-ring.tsx` |
| Feuilles, fenêtres | fondu de la `Modal` seul | `use-sheet-motion.ts`, `confirm-dialog.tsx` |
| Fond du tag actif | se pose et apparaît en fondu | `tag-filter-row.tsx` |
| Badges, champ qui tremble, coche, « + » à 45°, cadenas | pas joués | `subscription-row.tsx`, `text-field.tsx`, `subscription-form.tsx`, `index.tsx`, `lock-screen.tsx` |
| Aide au geste | pas jouée | `swipeable-row.tsx` |
| Parallaxe, défilement de la présentation | coupés | `onboarding.tsx` |
| Barre du toast, passage de la barre de budget à l'orange | gardés (`ReduceMotion.Never`) : ils donnent une information (temps restant, dépassement) sans déplacer d'objet | `toast.tsx`, `total-card.tsx` |

**Piège** (doc Reanimated) : `useReducedMotion` lit le réglage **au lancement de l'app**, et changer le réglage ne redessine pas les composants. Après avoir changé l'option, il faut fermer Orbit complètement et la rouvrir.

---

## 5. Règles appliquées

- **Seuil** : mise en page de la maquette jusqu'à `fontScale` 1,353 inclus ; au-delà, l'un sous l'autre. Exemple : iOS curseur tout à droite (1,353) → côte à côte ; « Police plus grande », premier cran (1,786) → empilé ; Android 1,5 → empilé.
- **Plafonds** : 1,353 pour les gros chiffres ; 1,75 pour les grands titres (28 → 49 points) ; 2 pour le reste (15 → 30 points).
- **Contraste** : 4,5:1 pour le texte, 3:1 pour les bordures.
- **Cibles** : 44 points au moins.

---

## 6. Les contrastes mesurés

Calcul de la formule WCAG 2.1 sur les couleurs de `theme.ts`, pour chaque couple texte / fond utilisé. Pour le surtitre du bandeau du détail, affiché à 70 % d'opacité, la couleur réellement vue a été recalculée.

| Couple | Où | Clair | Sombre |
| --- | --- | --- | --- |
| `ink` / `surface` | texte principal | 16,16 | 16,81 |
| `inkMuted` / `surface` | dates, aides | 5,58 | 7,78 |
| `inkMuted` / `surfaceRaised` | texte secondaire en carte, texte indicatif des champs | 6,19 | 6,79 |
| `inkMuted` / `surfaceSunken` | ligne en pause | 5,11 | 8,15 |
| `surface` / `ink` | puce et option sélectionnées | 16,16 | 16,81 |
| `onNight` / `night` | total, carte sombre | 15,55 | 14,19 |
| `onNightMuted` / `night` | libellés de la carte sombre, toast | 9,15 | 8,35 |
| `lime` / `night` | « par an », 7 jours, J-X | 11,84 | 10,80 |
| `warningOnNight` / `night` | budget dépassé | 9,82 | 8,96 |
| `onLime` / `lime` | boutons lime | 12,30 | 12,30 |
| `limeInk` / `limeSoft` | « En pause », économies, « Le plus cher » | 12,34 | 9,81 |
| `heroInk` / `heroBg` | bandeau « Prochain prélèvement » | 12,30 | 10,53 |
| `heroInk` à 70 % / `heroBg` | surtitre du bandeau | 5,60 | 5,98 |
| `trialInk` / `trialBg` | essai | 6,65 | 8,30 |
| `danger` / `dangerSoft` | badges « Demain », bouton Supprimer | **4,71** | 6,30 |
| `danger` / `surface` | message d'erreur | 5,09 | 7,49 |
| `danger` / `surfaceRaised` | « Vider la liste » | 5,64 | 6,53 |
| `onDanger` / `danger` | bouton rouge de confirmation | 5,64 | 7,06 |
| `warning` / `surfaceRaised` | rappel orange, phrase de budget | 5,72 | 8,12 |
| `warning` / `warningSoft` | bandeau « Pas de connexion » | 5,08 | 6,79 |
| `bubbleInk` / `bubble` | encadrés | 14,78 | 13,46 |
| `navActive` / `navBg` | onglet actif | 17,92 | 11,79 |
| `navMuted` / `navBg` | onglets inactifs | 6,19 | 7,03 |
| `lime` / bouton du toast | « Annuler » | 8,55 | 7,69 |
| blanc / 8 couleurs de tag | initiales | 5,13 à 6,74 | idem |
| `lineStrong` / `surfaceRaised` | bordure des champs (3:1) | 3,59 | 3,34 |

**Tous les textes passent.** Le plus juste est `danger` sur `dangerSoft` en clair (4,71:1), déjà corrigé à l'étape 01.

**Un point en dessous, non bloquant** : les pastilles de couleur des tags (point de la légende, segments des anneaux, points du calendrier) sont entre 2,3:1 et 3,4:1 sur les fonds sombres (`surfaceRaised` en sombre, `night`). Elles n'apportent jamais une information seules : le nom du tag et son pourcentage sont écrits à côté, et le lecteur d'écran lit les noms. Pas de changement proposé ; si tu veux les éclaircir en sombre, il faudra le décider, car ce sont les couleurs de la maquette.

Les textes désactivés (opacité 40 ou 45 %) passent sous 4,5:1. Les règles WCAG ne l'exigent pas pour un élément désactivé.

---

## 7. Les trois checklists du cahier des charges

État du **code**, écran par écran. « À voir » = à confirmer sur le téléphone (partie 9).

### Interface

| Point | Connexion, Inscription | Accueil | Formulaire, Tag | Détail | Statistiques | Profil | Présentation, Verrouillage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cibles de 44 points | oui | oui | oui | oui | oui | oui | oui |
| Texte le plus grand, rien de coupé | à voir | vu au simulateur | vu (formulaire) | à voir | vu au simulateur | vu au simulateur | à voir |
| Safe areas | oui | oui | oui | oui | oui | oui | oui |
| Clavier ne cache pas le champ | oui (08b) | — | oui (08b) | — | — | oui | — |
| Retour visuel à la pression | oui | oui | oui | oui | oui | oui | oui |
| Contraste 4,5:1 | oui | oui | oui | oui | oui | oui | oui |
| Un titre | oui | oui | oui | oui | oui | oui | oui |
| État vide avec bouton | — | oui | — | — | oui | — | — |
| Destructeur confirmé ou annulable | — | oui | oui (tag) | oui | — | oui | — |
| Conventions de plateforme | oui | oui | feuille modale iOS, retour Android | bouton retour | oui | oui | retour Android = « Passer » |
| Une carte dans une carte, rythme de 4 | non / oui | non / oui | non / oui | non / oui | non / oui | non / oui | non / oui |
| Animations et « Réduire les animations » | code oui, à voir | code oui, à voir | code oui, à voir | code oui | code oui, à voir | code oui | code oui, à voir |

Le rythme d'espacement suit des multiples de 4 dans `theme.ts` (`space`). Quelques marges de la maquette sont à 2, 6, 10, 14, 18 ou 22 points : elles reprennent la maquette au point près. Je les ai laissées.

### Accessibilité

| Point | État |
| --- | --- |
| Libellé sur chaque bouton-icône | fait |
| Ligne lue d'une traite | fait, testé (`spokenLabel`) |
| Rôle et état des onglets, interrupteurs, filtres | fait ; testé pour les puces et le sélecteur (partie 8) |
| App parcourue en entier avec VoiceOver ou TalkBack | **à faire par toi** (partie 9) |
| Équivalent sans geste | fait (actions sur la ligne et le tag, boutons du détail) |
| Couleur jamais seule | fait |

### Thème et code

| Point | État |
| --- | --- |
| Couleurs dans `theme.ts`, aucun hexadécimal ailleurs | vérifié (recherche dans tout `src/` : 0 résultat) ; polices et espacements dans `theme.ts`, mais 27 tailles de police écrites en dur dans les styles (partie 10) |
| Conforme à la maquette, clair et sombre | à revoir sur le téléphone (partie 9) |
| Audit croisé : 5 remarques, 3 corrigées | **à faire** : il dépend d'une autre personne du cours |

---

## 8. Les tests

Nouveau fichier `orbit/__tests__/accessibility-test.tsx`, deux tests de composant :

```tsx
    expect(screen.getByRole('button', { name: 'Netflix' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Streaming' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Aucun' })).not.toBeChecked();
```

- `getByRole('button', { name: 'Netflix' })` : cherche un élément comme le lecteur d'écran le voit, par son rôle et son nom. Si la puce était encore annoncée comme un `radio`, le test échouerait.
- `toBeChecked()` : vérifie l'état « coché ».

Le second test vérifie que le choix du thème annonce l'option cochée et prévient l'écran quand on touche « Sombre ».

Ce que le test a appris : un conteneur `role="radiogroup"` qui n'est pas lui-même un élément accessible n'est pas exposé comme groupe. Ce qui compte pour le lecteur d'écran, ce sont les options et leur état, et le test les vérifie.

Résultat : `npx tsc --noEmit` et `npx expo lint` sans erreur, `npm test` : **161 tests passent** (15 fichiers).

---

## 9. Configuration et manipulations à faire toi-même

### 9.1 Allumer les outils

**VoiceOver (iPhone)** : Réglages > Accessibilité > VoiceOver > activer. Plus simple : Réglages > Accessibilité > Raccourci d'accessibilité > cocher VoiceOver. Ensuite, trois appuis sur le bouton latéral l'allument ou l'éteignent. **Fais-le avant d'allumer VoiceOver**, sinon tu auras du mal à l'éteindre.

Gestes VoiceOver :

- glisser un doigt vers la droite / la gauche : élément suivant / précédent ;
- toucher deux fois n'importe où : activer l'élément entouré ;
- glisser un doigt vers le haut ou le bas : parcourir les **actions** (sur une ligne : « Mettre en pause », « Supprimer ») ;
- tourner deux doigts comme une molette : le **rotor** ; choisir « Titres », puis glisser vers le bas pour sauter de titre en titre ;
- trois doigts vers le haut / le bas : faire défiler.

**TalkBack (émulateur Android)** : il n'est pas toujours installé sur l'émulateur. Sur Medium_Phone, Paramètres > Accessibilité > TalkBack. S'il manque, installe « Android Accessibility Suite » depuis le Play Store de l'émulateur (image avec Google Play). Gestes :

- glisser vers la droite / la gauche : élément suivant / précédent ;
- toucher deux fois : activer ;
- actions d'un élément : toucher avec trois doigts (ou glisser vers le haut puis vers la droite, selon la version) ouvre le menu TalkBack > « Actions » ;
- défiler : deux doigts.

**Texte agrandi**

- iPhone : Réglages > Accessibilité > Affichage et taille du texte > Police plus grande. Curseur tout à droite **sans** l'option = plus grande taille standard (1,353). Option « Tailles plus grandes » activée, curseur tout à droite = maximum (3,571).
- Simulateur iOS, sans toucher : `xcrun simctl ui booted content_size extra-extra-extra-large` (taille standard maximale), `accessibility-extra-extra-extra-large` (maximum), `large` (normal).
- Android : Paramètres > Affichage > Taille et style de la police > curseur au maximum.

Orbit suit le changement **sans relancer** l'app (`useWindowDimensions`).

**Réduire les animations** : iPhone, Réglages > Accessibilité > Mouvement > Réduire les animations ; Android, Paramètres > Accessibilité > Couleur et mouvement > Supprimer les animations. **Ferme et rouvre Orbit** ensuite (4.9).

### 9.2 Un nouveau build ?

Non. Rien de natif n'a changé : seul le code JavaScript est modifié. Le build de développement installé suffit, avec Metro : `npx expo start --port 8082 --dev-client` depuis `orbit/`.

### 9.3 Manipulations VoiceOver (iPhone) et TalkBack (Android)

1. **Accueil.** Glisse élément par élément depuis le haut. **Attendu** : la date ; « Mes abonnements », titre ; « Total mensuel : 67,58 €, soit 810,96 € par an » en une fois ; « 7 abonnements » ; « Définir un budget, lien » ; « 5 prélèvements dans les 7 jours : 147,49 € » ; la recherche ; « Tous les abonnements », puis « Filtrer par Cloud »… avec « coché » sur le filtre actif ; « Prochains prélèvements », titre ; puis chaque ligne en une phrase. **Aucun** « Pause » ou « Supprimer » lu entre deux lignes.
2. **Actions sur une ligne.** Sur une ligne, glisse vers le haut (TalkBack : menu Actions). **Attendu** : « Mettre en pause », « Supprimer ». Choisis « Supprimer », touche deux fois. **Attendu** : la fenêtre « Supprimer … ? ». Glisse vers la droite : seuls le titre, le message, « Annuler », « Supprimer » ; **rien de l'accueil derrière**. « Annuler ».
3. **Tag.** Sur un filtre de tag, actions : « Modifier le tag ». **Attendu** : la feuille ; le premier élément lu est son titre ou « Fermer », pas un « Fermer » qui couvre l'écran.
4. **Onglets.** Sur la barre : « Abonnements, onglet, sélectionné » (formulation exacte selon le système), puis « Statistiques, onglet ».
5. **Statistiques.** **Attendu** : « Répartition : Internet & Tél. 59 %, … » en une fois ; « Mois, bouton radio, coché » ; chaque jour du calendrier lu avec sa date ; « Le plus cher : … » et « Tes économies : … » en une fois chacun.
6. **Fiche détail.** Touche une ligne. **Attendu** : « Retour, bouton » ; « Modifier » ; le bandeau « Prochain prélèvement : … » ; le nom, titre ; « 13,49 € par mois » ; « Coût annuel : … » ; « Part du budget : … » **sans « estompé »** ; chaque échéance avec son montant ; « Rappels : … » ; les boutons du bas. « Supprimer » : la fenêtre isole bien la lecture.
7. **Formulaire.** « + ». **Attendu** : « Nouvel abonnement », titre ; « Fermer » ; « Nom du service » ; « Netflix, bouton » (pas « bouton radio ») ; la case « Essai gratuit, case à cocher, non cochée » ; « Mensuel, bouton radio, coché » ; « Aucun, bouton radio, coché » ; « Nouveau tag, bouton ».
8. **Profil.** **Attendu** : « 7 abonnements », « membre depuis nov. 2026 » d'une traite ; « Auto, bouton radio, coché » ; « Rappels avant prélèvement, interrupteur » avec son état ; les trois moments en cases à cocher ; « Verrouiller avec Face ID, interrupteur ».
9. **Présentation.** Profil > « Revoir la présentation ». **Attendu** : seul l'écran affiché est lu (pas les titres des autres) ; « 1 sur 4 » ; « Passer » ; « Suivant ».
10. **Toast.** Mets un abonnement en pause par l'action. **Attendu** : le toast est lu tout seul.
11. **Hors ligne.** Mode avion, Réessayer sur l'accueil. **Attendu** : « Pas de connexion… » lu tout seul (déjà vérifié à l'étape 18).

### 9.4 Texte agrandi

À faire deux fois : **plus grande taille standard**, puis **maximum**.

1. **Accueil.** Standard : comme la maquette, total et anneau côte à côte, « Rechercher un abonnement » en entier. Maximum : anneau sous le total, total entier (pas « 9.. »), lignes avec le montant sous le nom, badge « Demain » écrit normalement.
2. **Onglets** : trois libellés lisibles, sans chevauchement.
3. **Statistiques** : maximum, « Statistiques » entier, Mois et Année l'un sous l'autre.
4. **Profil** : maximum, Auto, Clair, Sombre l'un sous l'autre, « Sombre » entier ; Prénom et Nom l'un sous l'autre ; e-mail sur une ligne.
5. **Fiche détail** (pas vue par moi) : maximum, cartes « Coût annuel » et « Part du budget » l'une sous l'autre, « Mettre en pause » et « Supprimer » l'un sous l'autre, la dernière échéance visible au-dessus des boutons, le toast au-dessus des boutons.
6. **Formulaire** : Prix et Fréquence l'un sous l'autre ; champs plus hauts, texte non coupé.
7. **Fenêtre « Supprimer … ? »** : maximum, le message défile si besoin, les deux boutons empilés et visibles.
8. **Feuille du tag, feuille des rappels** (pas vues par moi) : contenu qui défile, boutons atteignables.
9. **Présentation et écran verrouillé** (pas vus par moi) : maximum, pas d'illustration, texte qui défile, boutons atteignables.
10. **Partout** : aucun mot coupé au milieu, rien qui sort de l'écran.

---

## 10. Vérifier que ça marche

### 10.1 Ce que j'ai vérifié (simulateur iPhone 18 Pro, iOS 27, 30 nov.)

Sans toucher l'écran : taille de texte changée avec `simctl`, écrans ouverts par leurs liens (`orbit://statistics`, `orbit://profile`, `orbit://subscription-form`).

| Écran | Taille | Résultat |
| --- | --- | --- |
| Splash | maximum | « Orbit » et la phrase sur deux lignes, centrés |
| Accueil (haut) | maximum, avant le plafond général | « Mes abonnements » coupé en « abonne / ments » : **plafond des titres ajouté** |
| Accueil (haut) | maximum | titre entier sur deux lignes ; total « 67,58 € » entier ; anneau sous le total ; phrase des 7 jours puis somme ; onglets lisibles |
| Statistiques (haut) | maximum | titre entier, Mois / Année l'un sous l'autre, anneau, légende entière |
| Profil (haut) | maximum | e-mail coupé en « exemp / le.com » : **corrigé** (réduit pour tenir, avatar au-dessus) ; chiffres qui passent à la ligne ; Auto / Clair / Sombre empilés |
| Formulaire (haut) | maximum | titre entier, puces Populaires qui passent à la ligne, champs plus hauts, bouton « Ajouter l'abonnement » sur deux lignes |
| Accueil (haut) | plus grande taille standard | conforme à la maquette ; texte indicatif de la recherche coupé : **corrigé** (plafonné), vérifié ensuite en entier |
| Profil (haut) | plus grande taille standard | conforme, côte à côte |

Simulateur remis à la taille normale ensuite. Le bas des écrans demande de faire défiler : non vu.

### 10.2 Les animations de l'étape 20 à vérifier au toucher

Liste courte, d'après la doc 20, parties 8.2 et 10.11. Dis-moi lesquelles marchent ; je cocherai les cases correspondantes de l'étape 20.

**Vues en démo** (case « Catalogue, partie vue en démo »)

1. Liste en cascade à l'arrivée sur l'accueil.
2. Pause par glissement : la ligne glisse vers « Abonnements en pause », les autres remontent.
3. Suppression puis « Annuler » : la ligne s'efface, puis revient à sa place.
4. Toast qui monte, barre des 5 secondes.
5. Barre de budget qui se remplit et passe à l'orange (budget de 50 €).
6. Changement d'onglet : l'icône rebondit et devient pleine.
7. Présentation : parallaxe, point actif qui s'allonge, cascade de l'écran 1.

**Le reste du catalogue** (case « Catalogue, le reste »)

8. Total qui défile de 0 à sa valeur ; Mois / Année qui fait défiler les montants.
9. Anneaux qui se dessinent (accueil, statistiques).
10. Fond du tag actif qui glisse d'une puce à l'autre.
11. Feuilles (tag, rappels) qui montent en ressort et redescendent.
12. Badges « Aujourd'hui » / « Demain » qui rebondissent.
13. État vide : planète qui tourne lentement.
14. Fenêtre de confirmation en fondu et léger zoom.

**Micro-animations** (case « Micro-animations »)

15. Formulaire vide, « Ajouter l'abonnement » : les champs tremblent.
16. Planète dans le bouton pendant l'envoi (connexion, ajout), puis coche.
17. « + » qui tourne de 45° et revient.

**Réduire les animations** (case de l'étape 20, et case de l'étape 21) : option activée, Orbit fermée et rouverte. Fondus à la place des mouvements ; splash sans planète qui tourne ; montants directs ; pas de rebond, de tremblement ni de coche ; écran 3 de la présentation fixe ; écran verrouillé immobile.

### 10.3 Ce que tu dois revoir sur l'iPhone et l'émulateur Android

**Sur les deux**

- [ ] Manipulations VoiceOver (iPhone) et TalkBack (Android) de 9.3, points 1 à 11.
- [ ] Texte agrandi de 9.4 : plus grande taille standard, puis maximum (Android : curseur au maximum, 2).
- [ ] « Réduire les animations » (10.2, dernier point).
- [ ] Chaque écran en clair et en sombre, comparé à la maquette.
- [ ] Les 17 animations de 10.2 (le simulateur iOS suffit pour celles-ci).

**Sur l'émulateur Android en plus**

- [ ] Les deux revérifications de l'étape 17b (liseré des panneaux absent en clair et en sombre ; texte « sans empreinte »).
- [ ] Le build de développement Android est à refaire depuis l'étape 20 (doc 20, 7.1) : `npx expo run:android`.

**Le scénario Maestro, à relancer sur iOS et Android** : le splash de l'étape 20 a changé le démarrage, et le scénario a reçu « Passer » pour la présentation. Commande dans la doc 19 (partie 7) ; ferme Expo Go avant le test Android.

---

## 11. Ce qui reste à surveiller

- **Vérifications au toucher** : VoiceOver, TalkBack, le bas des écrans en texte agrandi, la fiche détail, les feuilles, la présentation et l'écran verrouillé en texte agrandi n'ont pas été vus par moi (10.3).
- **Audit croisé** : cinq remarques à recevoir, trois à corriger. Il dépend d'une autre personne.
- **27 tailles de police en dur** dans les styles (`fontSize: 22`, `46`…), dans 10 fichiers. La checklist ne vise que les couleurs ; les déplacer dans `theme.ts` ne changerait rien à l'écran. À faire si tu as le temps.
- **Plafond général à 2 sur iOS** : au-delà du double, le texte d'Orbit ne grossit plus, alors qu'iOS va jusqu'à 3,571. C'est le prix de « aucun mot coupé ». Les autres apps font souvent pareil.
- **Pastilles des tags en sombre** sous 3:1 (partie 6) : non bloquant, à décider.
- **`aria-modal` est propre à iOS.** Sur Android, la `Modal` isole déjà la fenêtre ; dans la feuille du tag, c'est `aria-hidden` sur la feuille qui le fait.
- **« Ton total passera à… »** : relu tout seul sur Android (`aria-live`) ; sur iOS, `aria-live` n'existe pas, la phrase est lue quand on y arrive.
- **Texte indicatif de la recherche** plafonné à 1,353 : un champ d'une ligne ne peut pas passer à la ligne.

---

## 12. Pour l'expliquer à l'oral

« L'accessibilité tient en quatre points. Un : chaque élément touchable a un rôle, un nom et un état, et les gestes ont un équivalent dans les actions du lecteur d'écran ; une ligne se lit d'une traite. Deux : les couleurs passent toutes 4,5:1, mesurées par script en clair et en sombre, et l'information n'est jamais portée par la couleur seule. Trois : le texte agrandi. React Native nous donne le facteur, `fontScale`. Jusqu'à la plus grande taille standard d'iOS, l'écran reste celui de la maquette ; au-delà, un hook, `useLargeText`, fait passer les éléments l'un sous l'autre, et des plafonds empêchent un mot de dépasser l'écran. Quatre : "Réduire les animations" remplace les mouvements par des fondus. »

---

## Pour aller plus loin

Le site de React Native sert sa version « Next » ; chaque prop utilisée ici a été vérifiée dans le code installé de React Native 0.88 (`node_modules/react-native/Libraries`).

- React Native, accessibilité : https://reactnative.dev/docs/accessibility
- React Native, `Text` (`maxFontSizeMultiplier`, `adjustsFontSizeToFit`) : https://reactnative.dev/docs/text
- React Native, `TextInput` : https://reactnative.dev/docs/textinput
- React Native, `View` (props d'accessibilité) : https://reactnative.dev/docs/view
- React Native, `AccessibilityInfo` : https://reactnative.dev/docs/accessibilityinfo
- React Native, `useWindowDimensions` : https://reactnative.dev/docs/usewindowdimensions
- Reanimated, accessibilité : https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/
- Reanimated, `useReducedMotion` : https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/
- React Native Testing Library, requêtes par rôle : https://oss.callstack.com/react-native-testing-library/docs/api/queries
- WCAG 2.1, contraste (en anglais) : https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html
