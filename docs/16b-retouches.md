# Étape 16b — Retouches : textes des rappels, fiche détail, Face ID automatique

## En une phrase

Trois retouches après les tests sur l'iPhone du 26 novembre : les notifications ont de **nouveaux textes** (N1), la fiche détail n'a plus de texte qui **déborde** ni de bouton « Mettre en pause » sur deux lignes (F6), et l'écran « Orbit est verrouillé » **lance Face ID tout seul** (N2).

Le cahier des charges a été mis à jour en premier (sections N1 et N2), puis le code.

---

## 1. Les notions à connaître

Déjà vus : fonction pure et test (doc 04), gabarit `` `${…}` `` (doc 15), `flexDirection: 'row'` et Flexbox (doc 01), `useEffect` (doc 06), `useRef` (doc 16), `AppState` (doc 15).

**`flexShrink` (rétrécir)**
Dans une rangée, chaque élément a une largeur. Quand la rangée est trop étroite pour tout contenir, `flexShrink: 1` dit : « cet élément-là a le droit de rétrécir ». Un texte qui rétrécit **passe à la ligne** au lieu de dépasser. Sans ça, il garde sa largeur et sort de la carte.

Analogie : deux personnes sur un banc trop court. Celle qui a `flexShrink: 1` se serre ; l'autre garde sa place.

**Marge intérieure (`paddingHorizontal`)**
L'espace vide entre le bord d'un bouton et son contenu, à gauche et à droite. Nos boutons en avaient 24 points de chaque côté.

**Drapeau**
Une petite mémoire oui/non qui dit si quelque chose reste à faire. Ici : « Face ID doit-il encore se lancer tout seul ? ». On le range dans un `useRef`, parce que le changer ne doit rien redessiner.

**`useEffectEvent`**
Un hook de React (depuis la version 19.2). Il fabrique une fonction qu'on appelle **depuis un effet** ou depuis un écouteur installé par un effet. Cette fonction lit toujours les valeurs les plus récentes du composant, sans qu'on ait à la mettre dans la liste `[…]` de l'effet. Si elle y était, l'effet se relancerait à chaque dessin. La règle : on ne l'appelle jamais pendant le dessin, ni depuis un bouton.

---

## 2. Ce que l'on voit à l'écran

**Les notifications** :

| Moment | Titre | Texte |
| --- | --- | --- |
| 3 jours avant | « Netflix revient dans 3 jours » | « 13,49 € prévus jeudi. Tu l'utilises toujours ? » |
| La veille | « Netflix, c'est demain » | « 13,49 € partent demain. Encore temps de le mettre en pause. » |
| Le jour même | « Netflix passe aujourd'hui » | « 13,49 € quittent ton compte aujourd'hui. » |
| Fin d'essai, la veille | « Ton essai Netflix se termine demain » | « Ensuite, 13,49 € par mois. Résilie avant si tu ne le gardes pas. » |
| Plusieurs le même jour | « 2 prélèvements demain » | « Netflix et Spotify, 23,48 € au total. » |

Ton tableau ne donnait pas trois cas. Je les ai déduits des autres textes et ajoutés au cahier des charges. **Ils sont à valider** :

- Fin d'essai 3 jours avant et le jour même : « Ton essai Netflix se termine dans 3 jours » et « Ton essai Netflix se termine aujourd'hui », avec le même texte que la veille.
- Essai d'un abonnement annuel : « par an » au lieu de « par mois ».
- Regroupement 3 jours avant et le jour même : « 2 prélèvements dans 3 jours » et « 2 prélèvements aujourd'hui ».

**La fiche détail** :

- Ligne « Rappels » : quand les trois moments sont cochés, « 3 jours avant, la veille, le jour même » passe sur deux lignes, alignées à droite, dans la carte.
- Pied de l'écran : « Mettre en pause » et « Supprimer » ont la même hauteur, et « Mettre en pause » tient sur une ligne, comme dans la maquette.

**L'écran verrouillé** : dès qu'il apparaît (au lancement, ou au retour après plus de 30 secondes), la fenêtre Face ID s'ouvre toute seule. Si tu touches « Annuler » ou si Face ID échoue, l'écran reste. Le bouton « Déverrouiller » relance Face ID.

---

## 3. Ce qui a été fait

| Fichier | Changement |
| --- | --- |
| `refs/Orbit — Cahier des charges complet.md` | Nouveaux textes des notifications ; Face ID lancé tout seul |
| `orbit/src/lib/reminders.ts` | Nouveaux textes dans `singleTexts` |
| `orbit/__tests__/reminders-test.ts` | Tests mis à jour, un test ajouté (135 en tout) |
| `orbit/src/app/(app)/subscription/[id].tsx` | Ligne « Rappels » qui passe à la ligne ; boutons du pied |
| `orbit/src/components/button.tsx` | Nouvelle option `inRow` |
| `orbit/src/hooks/use-lock.tsx` | Face ID lancé tout seul, une seule fois |

### 3.1 Les textes : `orbit/src/lib/reminders.ts`

La fonction `singleTexts` rend le titre et le texte d'une notification qui ne concerne qu'un abonnement.

```ts
function singleTexts(sub: Sub, due: Date, offset: number, trial: boolean): { title: string; body: string } {
  const price = formatEuro(sub.price);
  if (trial) {
    const unit = sub.billing_cycle === 'monthly' ? 'par mois' : 'par an';
    return {
      title: `Ton essai ${sub.name} se termine ${WHEN[offset]}`,
      body: `Ensuite, ${price} ${unit}. Résilie avant si tu ne le gardes pas.`,
    };
  }
  const texts: Record<number, { title: string; body: string }> = {
    // Trois jours avant, le jour de la semaine suffit : « 13,49 € prévus jeudi ».
    3: { title: `${sub.name} revient dans 3 jours`, body: `${price} prévus ${format(due, 'EEEE', { locale: fr })}. Tu l’utilises toujours ?` },
    1: { title: `${sub.name}, c’est demain`, body: `${price} partent demain. Encore temps de le mettre en pause.` },
    0: { title: `${sub.name} passe aujourd’hui`, body: `${price} quittent ton compte aujourd’hui.` },
  };
  return texts[offset];
}
```

- `sub`, `due`, `offset`, `trial` : l'abonnement, sa date de prélèvement, le délai (3, 1 ou 0 jour avant) et « est-ce un essai ? ».
- `formatEuro(sub.price)` donne « 13,49 € ».
- `if (trial) { … }` : pour un essai, on rend tout de suite le texte de fin d'essai. `WHEN[offset]` donne « dans 3 jours », « demain » ou « aujourd'hui ».
- `? 'par mois' : 'par an'` : la condition courte (doc 04). Mensuel donne « par mois », sinon « par an ».
- `Record<number, { title: string; body: string }>` : le type d'un petit tableau rangé par numéro. Chaque case contient un titre et un texte.
- `format(due, 'EEEE', { locale: fr })` : la fonction de `date-fns` qui écrit une date. `'EEEE'` demande le **nom complet du jour de la semaine**, et `locale: fr` le donne en français : « lundi », « jeudi ».
- `texts[offset]` : on prend la case qui correspond au délai.

**Pourquoi le jour de la semaine et pas la date ?** C'est ton texte. Trois jours avant, « jeudi » suffit et se lit plus vite que « 2 novembre ».

**Pourquoi l'apostrophe `’` dans le code ?** C'est l'apostrophe typographique, déjà utilisée dans tous les textes de l'app. Elle s'affiche plus joliment que `'`.

### 3.2 Les tests : `orbit/__tests__/reminders-test.ts`

Les tests comparent les textes exacts produits par `planNotifications`. Exemple, la veille :

```ts
      {
        date: at(11, 1, 9),
        title: 'Netflix, c’est demain',
        body: `${formatEuro(13.49)} partent demain. Encore temps de le mettre en pause.`,
        url: '/subscription/netflix',
      },
```

- `at(11, 1, 9)` : le 1er novembre 2026 à 9 h (petite fonction du fichier de test).
- `url` : l'écran ouvert quand on touche la notification.

Ce qui a changé :

- Le test des 3 jours attend « prévus lundi » : le Netflix du test est prélevé le 2 novembre 2026, qui est un lundi.
- Le Spotify du test coûte 9,99 € comme dans ton exemple, donc le regroupement attend 23,48 € (13,49 + 9,99).
- Le test de fin d'essai vérifie les trois moments et le texte complet de la veille.
- **Nouveau test** : un essai annuel dit « par an ».

### 3.3 La ligne « Rappels » : `orbit/src/app/(app)/subscription/[id].tsx`

**Le problème.** La ligne est une rangée : à gauche la cloche et « Rappels », à droite la valeur. Un texte React Native ne rétrécit pas par défaut. Avec « 3 jours avant, la veille, le jour même », la valeur gardait toute sa largeur et sortait de la carte.

```tsx
            <AppText style={[styles.bold, styles.remindersValue]}>
              {remindersLabel(reminders.settings, reminders.active, sub.is_paused)}
            </AppText>
```

- `style={[styles.bold, styles.remindersValue]}` : des crochets, donc une **liste de styles**. Le texte reçoit le gras, puis les règles de `remindersValue`.

```tsx
  // « 3 jours avant, la veille, le jour même » passe à la ligne au lieu de sortir de la carte.
  reminders: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingVertical: space[3],
    borderTopWidth: 1,
  },
  ...
  remindersValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
```

- `flexShrink: 1` : la valeur a le droit de rétrécir, donc elle passe à la ligne.
- `textAlign: 'right'` : les deux lignes restent collées à droite, comme dans la maquette (`text-align: right`).
- `paddingVertical: space[3]` : 12 points au-dessus et en dessous. Sur une ligne, la hauteur reste de 52 points ; sur deux lignes, le texte ne touche pas le trait du haut.

Aucune couleur ni taille en dur : `space[3]` vient de `theme.ts`.

### 3.4 Les boutons du pied : `orbit/src/components/button.tsx`

**Le problème, mesuré.** Sur un iPhone 13, chaque bouton du pied fait environ 169 points de large. Le contenu de « Mettre en pause » prend 152 points : l'icône (20), l'écart (8) et le texte (124, mesuré avec la police Plus Jakarta Sans). Avec 24 points de marge de chaque côté, il ne restait que 121 points pour 152 : le texte passait sur deux lignes. Le bouton devenait alors plus haut que « Supprimer ».

La maquette, elle, ne met **aucune marge** aux boutons du pied : ils remplissent chacun la moitié de la rangée et centrent leur contenu.

```tsx
  // Bouton qui partage une rangée à parts égales (pied de la fiche détail). Sans marge intérieure,
  // comme la maquette : avec 24 points de chaque côté, « Mettre en pause » passait sur deux lignes.
  inRow?: boolean;
```

- `inRow?: boolean` : une nouvelle option du bouton. Le `?` veut dire « facultative » ; sans elle, rien ne change pour les autres boutons de l'app.

```tsx
        styles.base,
        inRow && styles.inRow,
```

- `inRow && styles.inRow` : « si `inRow` est vrai, ajoute ce style ». Sinon, `false` est ignoré.

```tsx
  inRow: {
    flex: 1,
    paddingHorizontal: 0,
  },
  // Avec un texte agrandi dans les réglages d'accessibilité, le libellé passe à la ligne, centré.
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
```

- `flex: 1` : chaque bouton prend une part égale de la rangée.
- `paddingHorizontal: 0` : pas de marge, comme la maquette.
- `label` s'applique au texte de **tous** les boutons. Si quelqu'un agrandit le texte dans les réglages d'accessibilité du téléphone, le libellé passe à la ligne, centré, au lieu de sortir du bouton.

Dans la fiche, les boutons ne sont plus enveloppés dans une `View` :

```tsx
        {actions.map((action) => (
          <Button
            key={action.key}
            label={action.label}
            variant={action.variant}
            icon={action.icon}
            onPress={action.onPress}
            disabled={busy}
            inRow
          />
        ))}
```

- `inRow` écrit seul veut dire `inRow={true}`.
- **Pourquoi retirer la `View` ?** Dans une rangée, les éléments posés directement prennent tous la même hauteur. Avant, c'est la `View` qui s'étirait, pas le bouton à l'intérieur : un bouton sur deux lignes dépassait son voisin.

### 3.5 Face ID tout seul : `orbit/src/hooks/use-lock.tsx`

**Le besoin.** Toucher « Déverrouiller » à chaque ouverture fait un geste de trop. La fenêtre Face ID doit s'ouvrir dès que l'écran verrouillé apparaît.

**Le piège.** Quand la fenêtre Face ID s'ouvre, iOS met l'app dans l'état « inactive ». Quand elle se ferme, l'app repasse « active », exactement comme un retour au premier plan. Si on lançait Face ID à chaque retour au premier plan, l'annulation relancerait Face ID, qui relancerait… une boucle sans fin.

**Ce que dit la documentation.** La doc d'`expo-local-authentication` (SDK 58) ne parle ni des appels répétés ni de l'état de l'app. Le code installé du module (`node_modules/expo-local-authentication`) répond :

- sur **Android**, un second appel pendant le premier est refusé (erreur `app_cancel`) ;
- sur **iOS**, rien ne l'empêche : chaque appel crée une nouvelle demande.

C'est donc à l'app d'éviter le double déclenchement.

**La solution : un drapeau.** On note « Face ID doit se lancer » au moment où l'app se verrouille, et on l'efface dès qu'on le lance. Le retour au premier plan après la fenêtre Face ID trouve le drapeau effacé et ne fait rien.

```tsx
  // Face ID se lance tout seul une seule fois par verrouillage ; « Déverrouiller » sert à réessayer.
  // Sans ce drapeau, la fin de la fenêtre Face ID (retour au premier plan) la relancerait en boucle.
  const promptPending = useRef(false);
```

- `useRef(false)` : une mémoire qui commence à « non » et ne redessine rien quand elle change.

Au lancement, le drapeau est levé si l'app démarre verrouillée :

```tsx
      const lockNow = value === 'true' && canUse;
      promptPending.current = lockNow;
      setStored(value === 'true');
      setAvailable(canUse);
      setLocked(lockNow);
```

- `lockNow` : vrai si le verrouillage est allumé (`value === 'true'`) **et** (`&&`) que le téléphone a une biométrie (`canUse`).

La fonction qui lance Face ID une seule fois :

```tsx
  // iOS n'empêche pas une seconde demande pendant la première, et ne l'affiche qu'au premier plan.
  const promptOnce = useEffectEvent(() => {
    if (!promptPending.current || authenticating.current || AppState.currentState !== 'active') return;
    promptPending.current = false;
    unlock();
  });

  useEffect(() => {
    if (locked) promptOnce();
  }, [locked]);
```

- `useEffectEvent(() => { … })` : fabrique la fonction `promptOnce`, appelée depuis les effets (partie 1).
- `if (… || … || …) return;` : `||` veut dire « ou ». On s'arrête si **un seul** de ces cas est vrai :
  - `!promptPending.current` : le drapeau est baissé (le `!` veut dire « pas ») ;
  - `authenticating.current` : une fenêtre Face ID est déjà ouverte ;
  - `AppState.currentState !== 'active'` : l'app n'est pas encore à l'écran. iOS n'affiche pas Face ID dans ce cas.
- `promptPending.current = false;` : on baisse le drapeau **avant** de lancer Face ID.
- `unlock()` : la fonction déjà utilisée par le bouton « Déverrouiller ».
- `useEffect(…, [locked])` : chaque fois que `locked` change ; s'il vient de passer à vrai, on essaie de lancer Face ID.

Au retour au premier plan après plus de 30 secondes, l'écouteur `AppState` lève le drapeau avant de verrouiller :

```tsx
      if (enabled && shouldLockOnReturn(backgroundAt.current, Date.now())) {
        promptPending.current = true;
        setLocked(true);
      }
      backgroundAt.current = null;
      // Cas d'un lancement où l'app n'était pas encore au premier plan : la demande attendait.
      promptOnce();
```

- `promptOnce()` est appelé à **chaque** retour « active ». Il ne fait quelque chose que si le drapeau est levé : juste après un verrouillage, ou quand le lancement a eu lieu avant que l'app soit à l'écran.

Une dernière protection, dans `authenticate` :

```tsx
    if (authenticating.current) return false;
```

- Si une fenêtre Face ID est déjà ouverte, on n'en demande pas une seconde.

**Ce qui se passe, dans l'ordre, au lancement :**

1. L'app lit la préférence : verrouillage allumé. Le drapeau se lève et `locked` passe à vrai.
2. L'écran verrouillé s'affiche. L'effet `[locked]` appelle `promptOnce` : drapeau levé, app active. Le drapeau se baisse, Face ID s'ouvre.
3. Tu touches « Annuler ». iOS repasse l'app en « active ». L'écouteur appelle `promptOnce` : drapeau baissé, rien ne se passe. L'écran verrouillé reste.
4. Tu touches « Déverrouiller » : Face ID s'ouvre une nouvelle fois.

---

## 4. Règles métier appliquées

| Règle | Exemple |
| --- | --- |
| 3 jours avant : le jour de la semaine du prélèvement | Netflix 13,49 € le lundi 2 nov. 2026 → le 30 oct. à 9 h : « Netflix revient dans 3 jours », « 13,49 € prévus lundi. Tu l'utilises toujours ? » |
| Fin d'essai : prix et rythme après l'essai | Essai Netflix jusqu'au 12 nov. → le 11 nov. à 9 h : « Ton essai Netflix se termine demain », « Ensuite, 13,49 € par mois. … » |
| Regroupement : somme en centimes | Netflix 13,49 € + Spotify 9,99 € le même jour → « Netflix et Spotify, 23,48 € au total. » |
| Face ID automatique : une fois par verrouillage | Lancement → Face ID s'ouvre ; « Annuler » → l'écran reste, pas de nouvelle fenêtre ; « Déverrouiller » → nouvelle fenêtre |

---

## 5. Configuration à faire toi-même

### Faut-il refaire un build ?

**Non.** Les trois changements ne touchent que du code dans `src/` : aucun module natif ajouté, rien de changé dans `app.json`. La règle est expliquée dans la doc 16, partie 6.1.

1. Branche l'iPhone, ouvre l'app **Orbit** déjà installée (pas Expo Go).
2. Dans un terminal, dossier `orbit` : `npx expo start`. Laisse-le tourner.
3. L'app se connecte à Metro et reçoit le nouveau code. Si elle affiche encore l'ancien, tape `r` dans le terminal de Metro pour recharger.

**Piège pour les notifications** : les notifications déjà programmées gardent leurs **anciens textes** tant qu'Orbit ne les a pas reprogrammées. Ouvre l'app une fois après le rechargement : elle reprogramme tout à l'ouverture.

---

## 6. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (135 tests).

### 6.1 Les manipulations à faire

1. **Ligne « Rappels ».** Profil > coche les trois moments. Ouvre un abonnement : « 3 jours avant, la veille, le jour même » tient dans la carte, sur deux lignes, alignées à droite.
2. **Bouton « Mettre en pause ».** Sur la même fiche (un abonnement actif, pas un essai) : « Mettre en pause » tient sur une ligne, et il a la même hauteur que « Supprimer ». Mets en pause : « Reprendre » s'affiche de la même façon.
3. **Texte agrandi** (facultatif). Réglages de l'iPhone > Accessibilité > Affichage et taille du texte > Police plus grande : agrandis au maximum, reviens sur la fiche. Les libellés passent à la ligne, centrés, dans leurs boutons.
4. **Face ID au lancement.** Verrouillage allumé, ferme complètement Orbit (balaye-la vers le haut dans le sélecteur d'apps), rouvre-la. L'écran « Orbit est verrouillé » apparaît et Face ID se lance **sans toucher le bouton**.
5. **Annuler.** Recommence, cache ton visage, puis touche « Annuler » dans la fenêtre du système. L'écran verrouillé reste, et Face ID **ne se relance pas** tout seul. Touche « Déverrouiller » : Face ID s'ouvre.
6. **Retour après 30 secondes.** Va à l'écran d'accueil du téléphone, attends au moins 40 secondes, reviens : Face ID se lance tout seul, **une seule fois**.
7. **Retour avant 30 secondes.** Repars une dizaine de secondes, reviens : ni écran verrouillé, ni Face ID.
8. **Nouveaux textes.** Ajoute un abonnement dont le premier prélèvement est après-demain, et attends 9 h 00 le lendemain : « Netflix, c'est demain » (avec le nom de ton abonnement), « 13,49 € partent demain. Encore temps de le mettre en pause. »

### Résultats

| Test | Résultat |
| --- | --- |
| `tsc`, lint, 135 tests | Passent |
| Manipulations 1, 2, 4, 5 et 6 sur iPhone 13 (26 nov.) | Réussies : ligne « Rappels » dans la carte, « Mettre en pause » sur une ligne, Face ID lancé tout seul au lancement et au retour après 30 s, une seule fois, et pas relancé après « Annuler » |
| Manipulation 8 sur iPhone 13 (27 nov.) | Réussie : « Disney+, c'est demain » avec les nouveaux textes ; la toucher ouvre la fiche |
| Manipulation 7 sur iPhone 13 (27 nov.) | Réussie : retour avant 30 s, ni écran verrouillé ni Face ID |
| Manipulations 4 à 7 sur l'émulateur Android (27 nov.) | Réussies : la demande d'empreinte se lance toute seule au lancement et après plus de 40 s, une seule fois ; pas relancée après une annulation ; rien avant 30 s (détail dans `docs/16-verrouillage.md`) |
| Manipulation 3 sur iPhone 13 (27 nov.) : texte agrandi au maximum | Échec, reporté à l'étape 21 (audit) : voir ci-dessous |
| Manipulation 1 sur l'émulateur Android (27 nov.) | Réussie : la ligne « Rappels » de la fiche tient dans sa carte |
| Manipulation 2 sur l'émulateur Android | Non relevée |

**Texte agrandi au maximum sur l'iPhone (27 nov.).** L'app devient illisible :

- le total de l'accueil s'affiche « 9.. » ;
- le badge « Demain » s'écrit lettre par lettre, à la verticale ;
- les libellés des onglets se chevauchent ;
- « Sombre », dans le choix du thème du profil, est coupé ;
- le titre « Statistiques » est coupé en deux.

Ces corrections sont reportées à l'étape 21 (case « Plus grande taille de police système : aucun texte coupé »), qui audite tous les écrans d'un coup.

---

## 7. Ce qui reste à surveiller

- **Trois cas de texte déduits** (partie 2) : à valider. Si tu veux d'autres textes, ils sont tous dans `singleTexts` et dans le cahier des charges.
- **« Encore temps de le mettre en pause »** : pour un abonnement annuel, la pause marche aussi, le texte reste juste.
- **Boutons sur un petit téléphone** : sur un écran de 360 points de large (certains Android), « Mettre en pause » a 152 points de place pour 152,5. Il peut passer sur deux lignes ; les deux boutons gardent alors la même hauteur.
- **Retour au premier plan pendant l'écran verrouillé** : si tu as annulé Face ID, puis quittes l'app plus de 30 secondes, Face ID se relance tout seul au retour. C'est voulu : c'est un nouveau verrouillage.
- **Android** : la fenêtre d'empreinte ne change pas l'état de l'app ; le drapeau protège quand même d'un double appel.

---

## Pour aller plus loin

- `expo-local-authentication` (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/local-authentication/
- `useEffectEvent` : https://react.dev/reference/react/useEffectEvent
- `AppState` : https://reactnative.dev/docs/appstate
- `date-fns`, jetons de `format` : la JSDoc de `orbit/node_modules/date-fns/format.d.ts` (`EEEE` = nom du jour)
- Flexbox dans React Native : https://reactnative.dev/docs/flexbox
