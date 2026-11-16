# Étape 13 — Les statistiques

## En une phrase

L'onglet **Statistiques** montre maintenant où part l'argent : un anneau qui répartit le coût par tag avec les pourcentages, le calendrier du mois avec un point par prélèvement, l'abonnement le plus cher, et les économies faites grâce aux pauses. Un choix **Mois / Année** bascule tous les montants.

C'est la fonctionnalité F8 du cahier des charges.

---

## 1. Les notions à connaître

Déjà vus : composant et props (doc 01), état (doc 01), fonction pure et test (doc 04), tableau et `filter` / `reduce` / `map` (doc 04), SVG (doc 08b), rendu conditionnel (doc 06), boucle `for` (doc 09), `useSubscriptions` (doc 05), liste d'écouteurs (doc 12).

**`Map`**
Un classeur à onglets : chaque onglet a une étiquette (la **clé**) et contient une valeur. `map.get('Streaming')` ouvre l'onglet « Streaming », `map.set('Streaming', valeur)` le remplit. On s'en sert pour regrouper : un onglet par tag, ou un onglet par jour du mois. Attention, `Map` (avec une majuscule) n'a rien à voir avec `.map()`, qui transforme chaque élément d'une liste.

**Refactorisation**
Réorganiser du code sans changer ce qu'il fait, pour éviter de l'écrire deux fois. Ici, l'anneau de la carte du total a été sorti dans son propre composant, réutilisé par les statistiques.

**Grille**
Des cases rangées en lignes et en colonnes. Le calendrier en a 7 colonnes (du lundi au dimanche). En React Native, on l'obtient avec des cases de largeur 100 ÷ 7 % qui passent à la ligne toutes seules (`flexWrap: 'wrap'`).

---

## 2. Ce que l'on voit à l'écran

De haut en bas :

1. **« Statistiques »** et le choix **Mois / Année**.
2. **L'anneau de répartition** : un segment par tag, de la couleur du tag, et le total au centre (« 194,77 € par mois »). À droite, la légende : une pastille, le nom du tag et son pourcentage (« 82,3 % »). Les abonnements sans tag forment « Sans tag ».
3. **Le calendrier du mois** : le nom du mois, « 9 prélèvements · 184,77 € », les initiales des jours, puis un point de la couleur du tag sous chaque jour de prélèvement. Aujourd'hui est entouré, les jours passés sans prélèvement sont grisés.
4. **« Le plus cher »**, sur fond vert pâle : le nom et le montant (« Navigo · 88,80 € / mois »).
5. **« Tes économies »**, sur fond sombre, seulement s'il y a au moins une pause : « 108,80 € par mois grâce à tes pauses » et « 0,00 € économisés depuis le début ».

**En mode Année**, le total, « Le plus cher » et les économies par mois sont multipliés par 12 (« / an », « par an »). Les pourcentages ne changent pas, puisque chaque tag est multiplié par 12 lui aussi. Le calendrier et les économies depuis le début restent les mêmes : ils portent sur des prélèvements réels, pas sur une moyenne.

**Les autres états**, comme sur l'accueil :

| État | Ce qui s'affiche |
| --- | --- |
| Chargement | 3 blocs gris à la place des cartes |
| Erreur | « Impossible de charger tes abonnements. », « Vérifie ta connexion internet, puis réessaie. », « Réessayer » |
| Vide | Un graphique en camembert gris, « Pas encore de statistiques », « Ajoute un abonnement pour voir où part ton argent, catégorie par catégorie. », « Ajouter un abonnement » |

L'état vide s'affiche aussi si tous les abonnements sont en pause ou en essai : il n'y a alors rien à répartir.

---

## 3. Ce qui a été fait

### 3.1 Les calculs : `orbit/src/lib/statistics.ts` (nouveau)

Quatre fonctions pures, testées, sans écran.

**La répartition par tag.**

```ts
export function tagBreakdown(subs: StatSub[], today: Date = new Date()): TagShare[] {
  const groups = new Map<string | null, TagShare>();
  for (const sub of subs) {
    const cost = monthlyCost(sub, today);
    if (cost <= 0) continue;
    const key = sub.tag?.id ?? null;
    const group = groups.get(key) ?? { tagId: key, label: sub.tag?.name ?? 'Sans tag', colorId: sub.tag?.color ?? null, cost: 0, percent: 0 };
    group.cost += cost;
    groups.set(key, group);
  }
  const total = [...groups.values()].reduce((sum, group) => sum + group.cost, 0);
  return [...groups.values()]
    .map((group) => ({ ...group, cost: Math.round(group.cost * 100) / 100, percent: (group.cost / total) * 100 }))
    .sort((a, b) => b.cost - a.cost || a.label.localeCompare(b.label, 'fr'));
}
```

- `new Map<string | null, TagShare>()` : un classeur dont chaque onglet est un tag. La clé `null` est l'onglet « Sans tag ».
- `monthlyCost(sub, today)` (doc 04) : 0 pour une pause ou un essai en cours. `if (cost <= 0) continue;` les ignore : `continue` passe directement à l'abonnement suivant.
- `sub.tag?.id ?? null` : l'identifiant du tag, ou `null` s'il n'y en a pas.
- `groups.get(key) ?? { … }` : l'onglet existe déjà ? On le reprend. Sinon on en crée un vide.
- `group.cost += cost` : on ajoute le coût de l'abonnement à celui du tag.
- `[...groups.values()]` : la liste de tous les onglets. Les `...` « déversent » le contenu du classeur dans une liste, pour pouvoir utiliser `reduce`, `map` et `sort`.
- `percent: (group.cost / total) * 100` : la part du tag dans le total, en %.
- `.sort(…)` : du plus gros au plus petit ; à égalité, par ordre alphabétique.

**Pourquoi regrouper par tag, et pas par couleur comme l'anneau de la carte du total ?** Deux tags peuvent avoir la même couleur. Sur l'accueil, l'anneau ne montre que des couleurs, donc les regrouper par couleur suffit. Ici, la légende affiche le **nom** de chaque tag : il faut un onglet par tag.

**Exemple.** Netflix 15 € et Disney+ 5 € (Streaming), Spotify 10 € (Musique), Salle de sport 20 € et Assurance 120 €/an (sans tag), Deezer en pause. Sans tag : 20 + 10 = 30 € (50 %) ; Streaming : 20 € (33 %) ; Musique : 10 € (17 %). Deezer ne compte pas.

**Le plus cher.**

```ts
export function mostExpensive<T extends StatSub>(subs: T[], today: Date = new Date()): { sub: T; cost: number } | null {
  const priced = subs
    .map((sub) => ({ sub, cost: monthlyCost(sub, today) }))
    .filter((entry) => entry.cost > 0)
    .sort((a, b) => b.cost - a.cost || byName(a.sub, b.sub));
  return priced[0] ?? null;
}
```

- On compare les **coûts mensuels**, comme le demande le cahier : une assurance à 240 € par an (20 € par mois) passe après une box à 30 € par mois.
- `.filter(… > 0)` : sans les pauses ni les essais.
- `byName` : à égalité, le premier par ordre alphabétique (Deezer avant Spotify).
- `priced[0] ?? null` : le premier de la liste triée, ou `null` s'il n'y en a aucun.

**Le calendrier du mois.**

```ts
export function monthBillings<T extends StatSub>(subs: T[], today: Date = new Date()): Map<number, T[]> {
  const days = new Map<number, T[]>();
  const firstDay = startOfMonth(today);
  for (const sub of subs) {
    if (sub.is_paused) continue;
    const [date] = upcomingBillingDates(sub, 1, firstDay);
    if (!isSameMonth(date, firstDay)) continue;
    const day = getDate(date);
    days.set(day, [...(days.get(day) ?? []), sub]);
  }
  return days;
}
```

- `startOfMonth(today)` (date-fns) : le 1er du mois en cours.
- `upcomingBillingDates(sub, 1, firstDay)` (doc 11) : la première échéance **à partir du 1er du mois**, en faisant comme si on était le 1er. C'est la seule qui peut tomber dans le mois (un abonnement mensuel n'est prélevé qu'une fois par mois).
- `const [date] = …` : on prend le premier élément de la liste.
- `isSameMonth(date, firstDay)` : si cette échéance tombe le mois suivant (un annuel, par exemple), on ne l'affiche pas.
- `getDate(date)` : le numéro du jour (de 1 à 31).
- `days.set(day, [...(days.get(day) ?? []), sub])` : on ajoute l'abonnement à l'onglet de ce jour. Plusieurs abonnements peuvent tomber le même jour.

Le calendrier montre **tout le mois**, jours passés compris : il répond à « combien me coûte ce mois-ci ? ».

**Exemple.** Un abonnement du 31 janvier tombe le 30 novembre (dernier jour du mois, règle du doc 04). Un annuel du 8 novembre 2025 apparaît le 8 ; un annuel du 8 mars, non.

**Les économies depuis le début.**

```ts
export function savingsSinceStart(subs, today = new Date()): number {
  const end = startOfDay(today);
  let cents = 0;
  for (const sub of subs) {
    if (!sub.is_paused || !sub.paused_at) continue;
    const pausedAt = parseISO(sub.paused_at);
    const start = parseISO(sub.start_date);
    for (let periods = 0; ; periods += 1) {
      const date = sub.billing_cycle === 'monthly' ? addMonths(start, periods) : addYears(start, periods);
      if (date > end) break;
      if (date > pausedAt) cents += Math.round(sub.price * 100);
    }
  }
  return cents / 100;
}
```

- Pour chaque abonnement en pause, on parcourt ses échéances depuis la date d'origine.
- `for (let periods = 0; ; periods += 1)` : une boucle sans condition d'arrêt dans sa parenthèse. Elle s'arrête avec `break` (« sors de la boucle ») dès qu'une échéance dépasse aujourd'hui.
- `if (date > pausedAt)` : on ne compte que les échéances tombées **après** la mise en pause. Ce sont celles que l'utilisatrice n'a pas payées.
- On additionne en centimes, comme partout (doc 04).
- C'est là que sert la date de pause (`paused_at`) enregistrée à l'étape 12, et la raison pour laquelle « Annuler » une reprise remet l'ancienne date.
- Les abonnements supprimés ne comptent pas : on ne sait pas s'ils ont été résiliés chez le service.

**Exemple.** Netflix (13,49 €, le 20 de chaque mois) mis en pause le 1er septembre, aujourd'hui le 16 novembre : échéances du 20 septembre et du 20 octobre, soit 2 × 13,49 = 26,98 €. Mis en pause aujourd'hui : 0,00 €, ce qui est le cas de tes pauses sur la capture.

### 3.2 L'anneau partagé : `orbit/src/components/tag-ring.tsx` (nouveau)

L'anneau de la carte du total (doc 08b) était écrit dans `total-card.tsx`. Les statistiques en ont besoin d'un autre, plus grand et plus épais. Plutôt que de copier le dessin, il est devenu un composant :

```tsx
<TagRing size={128} radius={38} strokeWidth={12} groups={breakdown}>
  <AppText style={styles.donutTotal}>{formatEuro(total * factor)}</AppText>
  <AppText color={colors.inkMuted} style={styles.donutUnit}>{unit}</AppText>
</TagRing>
```

- `size` : la taille affichée ; `radius` et `strokeWidth` : le rayon et l'épaisseur du cercle, dans un carré de dessin de 100 × 100.
- `groups` : la liste des coûts par tag, avec leur couleur.
- `trackColor` (facultatif) : le cercle de fond, utilisé sur la carte du total mais pas ici.
- Ce qu'on met entre `<TagRing>` et `</TagRing>` (les `children`) s'affiche **au centre** de l'anneau.

Le calcul des segments est resté le même : chaque segment est un arc de longueur proportionnelle au coût du tag, qui commence là où le précédent s'arrête (doc 08b). Il est rangé dans une fonction à part, `ringSegments`. Une première version faisait ce calcul directement dans le `.map()` de l'affichage, mais le contrôle du code (`npx expo lint`, règles du React Compiler) l'a refusé : on ne modifie pas une variable pendant qu'on dessine.

`total-card.tsx` utilise maintenant `<TagRing … trackColor={colors.nightLine}>` : l'accueil n'a pas changé à l'écran.

### 3.3 L'écran : `orbit/src/app/(app)/(tabs)/statistics.tsx`

**Mois ou Année.**

```tsx
const [period, setPeriod] = useState<Period>('month');
const factor = period === 'year' ? 12 : 1;
const unit = period === 'year' ? 'par an' : 'par mois';
```

- `period` : le choix en cours, « mois » au départ.
- `factor` : le multiplicateur, 1 ou 12. Chaque montant affiché est multiplié par `factor`.
- Le choix utilise le `SegmentedControl` du formulaire (doc 08), qui s'annonce « bouton radio, sélectionné ».

**Les données.** L'écran utilise `useSubscriptions` (doc 05), comme l'accueil. Il se recharge donc à chaque retour sur l'onglet, et après chaque action grâce à la liste d'écouteurs (doc 12) : mettre un abonnement en pause sur l'accueil met à jour les statistiques.

**Le choix de l'état à afficher.**

```tsx
let body;
if (isLoading) { body = …; }
else if (error) { body = …; }
else if (breakdown.length === 0) { body = …; }
else { body = …; }
```

`let body;` déclare une variable sans valeur. Les `if` / `else if` / `else` lui donnent une valeur selon le cas, dans cet ordre : chargement, erreur, vide, contenu. C'est plus lisible ici que quatre conditions ternaires enchaînées.

**La grille du calendrier.**

```tsx
const leadingBlanks = getISODay(firstDay) - 1;
const cells: (number | null)[] = [
  ...Array.from({ length: leadingBlanks }, () => null),
  ...Array.from({ length: getDaysInMonth(today) }, (_, index) => index + 1),
];
```

- `getISODay(firstDay)` (date-fns) : le jour de la semaine du 1er, de 1 (lundi) à 7 (dimanche). En novembre 2026, le 1er est un dimanche : 7. Il faut donc 6 cases vides avant lui.
- `getDaysInMonth(today)` : le nombre de jours du mois (30 en novembre).
- `cells` : la liste des cases, `null` pour une case vide, sinon le numéro du jour. Elle donne `[null, null, null, null, null, null, 1, 2, …, 30]`.
- Chaque case fait `width: \`${100 / 7}%\`` : un septième de la largeur. Avec `flexWrap: 'wrap'`, la 8ᵉ case passe toute seule à la ligne.

**Chaque jour :**

- `billings.get(day) ?? []` : les abonnements prélevés ce jour-là ;
- jusqu'à 3 points de 5 points de diamètre, de la couleur du tag (`items.slice(0, 3)` garde les 3 premiers) ;
- aujourd'hui : un cercle de 1,5 point autour du numéro ;
- un jour passé sans prélèvement : numéro grisé ; un jour avec prélèvement : numéro en gras ;
- `aria-label` : « 29 novembre : Navigo, Salle de sport ». La rangée « L M M J V S D » est cachée aux lecteurs d'écran (`aria-hidden`) : des initiales seules ne voudraient rien dire.

**L'anneau** est aussi accessible d'un seul bloc : VoiceOver lit « Répartition : Sans tag 82 %, Streaming 18 % ».

---

## 4. Règles métier appliquées

| Règle (cahier des charges) | Exemple |
| --- | --- |
| Répartition = coût mensuel de chaque tag ÷ total | Sans tag 30 €, Streaming 20 €, Musique 10 € → 50 %, 33 %, 17 % |
| En Année, montants × 12, % inchangés | 194,77 € par mois → 2 337,24 € par an ; 82,3 % reste 82,3 % |
| Pauses et essais en cours exclus | Deezer en pause : absent de l'anneau et du calendrier |
| Le plus cher : plus gros coût mensuel ; égalité → nom | Box 30 € > Assurance 240 €/an (20 €/mois) ; Deezer avant Spotify |
| Calendrier : un point de la couleur du tag par prélèvement | Navigo et Salle de sport le 29 : deux points gris |
| Économies par mois = prix d'origine des pauses | Voir doc 12 |
| Économies depuis le début = échéances tombées pendant la pause × prix | Pause le 1er septembre, prélevé le 20 → 2 × 13,49 = 26,98 € |
| « Tes économies » masquée sans pause | Aucune pause → la carte n'apparaît pas |

---

## 5. Les tests : `orbit/__tests__/statistics-test.ts` (nouveau)

14 tests (105 en tout) :

- répartition : coûts par tag (annuels ÷ 12, pauses exclues), pourcentages, essai en cours ignoré ;
- le plus cher : plus gros coût, annuel comparé au mois, égalité par le nom, rien si aucun payant ;
- calendrier : jours et regroupement, jours passés, annuel du mois seulement, abonnement du 31 en novembre ;
- économies depuis le début : deux échéances pendant la pause, échéance d'avant la pause ignorée, abonnements actifs ignorés.

---

## 6. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (105 tests). Puis `npx expo start --port 8082`, la touche **i**, et l'onglet **Statistiques**.

### Résultats (16 novembre 2026, simulateur iPhone 17, thème sombre)

| Test | Résultat |
| --- | --- |
| Anneau et légende (Sans tag 82,3 %, Streaming 17,7 %), total au centre | Conforme (capture) |
| Calendrier de novembre : points aux bons jours, le 16 entouré, le 30 pour un abonnement du 31 | Conforme (capture) |
| « Le plus cher » : Navigo 88,80 € / mois | Conforme (capture) |
| « Tes économies » : 108,80 € par mois, 0,00 € depuis le début (pauses du jour) | Conforme (capture) |
| Mois / Année | Validé par toi |

---

## 7. Ce qui reste à surveiller

- **Animations** : les segments de l'anneau qui se dessinent l'un après l'autre, les points du calendrier qui apparaissent en cascade, les montants qui défilent au changement Mois / Année. Étape 17.
- **« Économisés depuis le début »** : à revérifier dans quelques semaines, quand une échéance sera tombée pendant une pause.
- **Textes longs** : un nom de tag très long est coupé avec « … » dans la légende ; à vérifier avec la plus grande taille de police (étape 18).
- **Android** : non testé sur l'émulateur.

---

## 8. Pour l'expliquer à l'oral

« L'écran Statistiques ne lit rien de nouveau dans la base : il reprend les mêmes abonnements que l'accueil et **calcule** tout dans l'app, avec quatre fonctions pures testées dans `statistics.ts`. La répartition regroupe le coût mensuel par tag dans une `Map`, un classeur avec un onglet par tag. Le plus cher compare les coûts mensuels, pour qu'un annuel soit jugé sur ce qu'il coûte vraiment chaque mois. Le calendrier cherche la première échéance de chaque abonnement à partir du 1er du mois. Les économies depuis le début comptent les échéances tombées après la date de pause, celle qu'on enregistre depuis l'étape 12.

Le choix Mois / Année est un simple état : un multiplicateur 1 ou 12 appliqué aux montants, les pourcentages ne changent pas.

Pour ne pas dessiner deux fois un anneau, j'ai sorti celui de la carte du total dans un composant `TagRing`, réutilisé ici en plus grand : c'est une refactorisation, l'accueil n'a pas changé. Enfin, l'écran gère les mêmes états que l'accueil : chargement, erreur, vide et contenu. »

---

## Pour aller plus loin

- `react-native-svg` avec Expo : https://docs.expo.dev/versions/v58.0.0/sdk/svg/
- `Map` en JavaScript : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Map
- Fonctions de date-fns utilisées (`startOfMonth`, `getISODay`, `getDaysInMonth`, `isSameMonth`) : JSDoc des fichiers de `orbit/node_modules/date-fns/`
- Flexbox et `flexWrap` : https://reactnative.dev/docs/flexbox
