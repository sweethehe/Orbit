# Étape 04 — Logique métier (les calculs)

## En une phrase

On a écrit toutes les règles de calcul du cahier des charges (prochaine échéance, rappel « Demain », total mensuel, coût annuel, tri de la liste, affichage des euros et des dates) et toutes les vérifications du formulaire d'abonnement. Chaque règle est vérifiée automatiquement par **45 tests**.

Rien de visible dans l'app pour l'instant : ces fonctions seront utilisées par l'accueil (F3), le formulaire (F2), le détail (F5) et la pause (F6).

---

## 1. Les notions à connaître

Les termes des docs précédentes ne sont pas répétés (composant, hook, `async`… : docs 01 et 03).

**Logique métier**
Les règles propres à **notre** app, indépendamment de l'affichage : « un abonnement annuel compte pour 1/12 dans le total mensuel », « le 31 janvier + 1 mois = le 28 février ». Le « métier » d'Orbit, c'est la gestion d'abonnements.

**Fonction pure**
Une fonction qui, pour les mêmes entrées, donne **toujours** le même résultat, et qui ne modifie rien autour d'elle : pas d'appel à Supabase, pas d'affichage. Comme une calculatrice : 2 + 2 fait toujours 4.
Le cahier des charges demande que les calculs soient des fonctions pures, isolées de l'interface. On peut alors les vérifier sans lancer l'app.

**Test automatique (test unitaire)**
Un petit programme qui appelle une fonction avec un exemple et vérifie le résultat : « `nextBillingDate` avec le 31 janvier, un 1er mars, doit renvoyer le 31 mars ». Si le résultat est différent, le test **échoue** et indique ce qui était attendu et ce qui a été obtenu.
« Unitaire » veut dire qu'on teste une petite unité (une fonction) à la fois.

**Jest et jest-expo**
**Jest** est l'outil qui exécute les tests et affiche le résultat. **jest-expo** est la configuration de Jest adaptée aux projets Expo. Ce sont des outils de **développement** : ils ne sont pas inclus dans l'app installée sur le téléphone.

**Tableau (array) et ses méthodes**
Une liste de valeurs, écrite `[a, b, c]`. JavaScript fournit des fonctions pour travailler sur les listes :

| Méthode | Ce qu'elle fait | Exemple |
| --- | --- | --- |
| `filter` | Garde les éléments qui respectent une condition | Garder les abonnements non en pause |
| `map` | Transforme chaque élément | Passer de « abonnement » à « abonnement + sa date » |
| `sort` | Trie | Du plus proche au plus lointain |
| `reduce` | Combine tous les éléments en une seule valeur | Additionner tous les prix |

**Générique `<T>`**
Une façon de dire à TypeScript « cette fonction marche avec plusieurs types, et renvoie le même type qu'elle a reçu ». Voir `sortSubscriptions` plus bas.

---

## 2. Ce qui a été fait

### 2.1 Les calculs : `orbit/src/lib/billing.ts`

#### `nextBillingDate` : la prochaine échéance

**La règle du cahier des charges.** Partir de la date du premier prélèvement. Tant qu'elle est avant aujourd'hui, ajouter 1 mois (ou 1 an). La première date égale ou postérieure à aujourd'hui est la prochaine échéance. Si le jour n'existe pas dans le mois (31 février), prendre le dernier jour du mois, mais toujours repartir du jour d'origine.

**Exemple.** Abonnement commencé le **31 janvier 2026**, mensuel :

| Nombre de mois ajoutés | Date calculée | Pourquoi |
| --- | --- | --- |
| 0 | 31 janvier | Date d'origine |
| 1 | **28 février** | Le 31 février n'existe pas → dernier jour du mois |
| 2 | **31 mars** | On repart du 31 janvier + 2 mois, et non du 28 février + 1 mois |
| 3 | 30 avril | Avril a 30 jours |

Si on était parti de l'échéance précédente (28 février + 1 mois), on aurait obtenu le 28 mars, puis le 28 de chaque mois : l'abonnement « glisserait ».

**Le code :**

```ts
export function nextBillingDate(
  sub: Pick<Subscription, 'billing_cycle' | 'start_date'>,
  today: Date = new Date(),
): Date {
  const start = parseISO(sub.start_date);
  const todayStart = startOfDay(today);
  let periods = 0;
  let candidate = start;
  while (candidate < todayStart) {
    periods += 1;
    candidate = sub.billing_cycle === 'monthly' ? addMonths(start, periods) : addYears(start, periods);
  }
  return candidate;
}
```

Ligne par ligne :

- `sub: Pick<Subscription, 'billing_cycle' | 'start_date'>` : la fonction reçoit un abonnement. `Pick` veut dire « je n'ai besoin que de ces deux colonnes ». On peut donc l'appeler avec un abonnement complet, ou avec juste ces deux informations, ce qui est pratique dans les tests.
- `today: Date = new Date()` : la date du jour. `new Date()` crée la date et l'heure actuelles, et c'est la valeur par défaut. Dans les tests, on donne une date fixe à la place (« fais comme si on était le 29 octobre 2026 »). Sans ça, les tests donneraient des résultats différents chaque jour.
- `parseISO(sub.start_date)` : la base renvoie la date sous forme de texte, `'2026-01-31'`. `parseISO` (bibliothèque `date-fns`) la transforme en vraie date, **dans le fuseau horaire du téléphone**, comme le demande le cahier des charges.
- `startOfDay(today)` : ramène aujourd'hui à minuit. On compare des jours, pas des heures : un prélèvement d'aujourd'hui doit compter comme « aujourd'hui » même à 18 h.
- `let periods = 0;` : `let` crée une variable dont la valeur va changer (contrairement à `const`). Elle compte le nombre de mois ou d'années ajoutés.
- `while (candidate < todayStart) { … }` : `while` veut dire « tant que ». Tant que la date candidate est avant aujourd'hui, on recommence le bloc.
- `periods += 1;` : ajoute 1 à `periods`. C'est la même chose que `periods = periods + 1`.
- `addMonths(start, periods)` : la date d'origine plus N mois. **C'est toujours `start` qu'on utilise**, jamais la date précédente : c'est ce qui évite le glissement. `addMonths` (date-fns) prend déjà le dernier jour du mois quand le jour n'existe pas.

**La pause** (étape 12) ne demande rien de plus : comme le calcul repart toujours de la date d'origine, un abonnement qui reprend retrouve son calendrier, comme le demande le cahier des charges.

#### `reminderLabel` : le rappel « Demain », « Dans 3 jours »

| Jours avant le prélèvement | Résultat |
| --- | --- |
| 0 | « Aujourd'hui » |
| 1 | « Demain » |
| 2 à 7 | « Dans X jours » |
| Plus de 7 | `null` (rien : l'écran affichera seulement la date) |

`differenceInCalendarDays(billingDate, today)` compte les jours **de calendrier** entre deux dates, sans tenir compte des heures. Du 29 octobre à 23 h au 30 octobre à 1 h, il y a 1 jour : on affiche bien « Demain ».

`` `Dans ${days} jours` `` : gabarit de texte (doc 03) qui insère le nombre.

#### `formatShortDate` : « 12 nov. »

```ts
return format(date, 'd MMM', { locale: fr });
```

`format` (date-fns) écrit une date selon un modèle : `d` = le jour sans zéro devant, `MMM` = le mois abrégé. `{ locale: fr }` demande les noms de mois en français.

#### `monthlyTotal` : le total mensuel

**La règle.** Somme des prix mensuels + somme des prix annuels divisés par 12, sur les abonnements actifs (pas en pause), arrondi au centime.

**Exemple.** Netflix 13,49 €/mois + Spotify 11,12 €/mois + un abonnement à 120 €/an + une salle de sport à 50 €/mois **en pause** :
13,49 + 11,12 + 120 ÷ 12 = 13,49 + 11,12 + 10 = **34,61 €**. La salle de sport ne compte pas.

```ts
export function monthlyTotal(subs: BillingFields[]): number {
  const cents = subs
    .filter((sub) => !sub.is_paused)
    .reduce((sum, sub) => {
      const priceCents = Math.round(sub.price * 100);
      return sum + (sub.billing_cycle === 'monthly' ? priceCents : priceCents / 12);
    }, 0);
  return Math.round(cents) / 100;
}
```

- `.filter((sub) => !sub.is_paused)` : on garde seulement les abonnements dont `is_paused` est faux.
- `.reduce((sum, sub) => …, 0)` : on parcourt la liste en gardant un total qui démarre à `0`. À chaque abonnement, on renvoie « le total jusqu'ici + ce que coûte cet abonnement par mois ».
- `Math.round(sub.price * 100)` : on convertit le prix **en centimes** (13,49 € → 1 349 centimes).

**Pourquoi les centimes ?** Les ordinateurs calculent mal certains nombres à virgule : en JavaScript, `0.1 + 0.2` donne `0.30000000000000004`. Avec des nombres entiers (des centimes), le problème disparaît. On repasse en euros à la fin, en divisant par 100, après avoir arrondi avec `Math.round`.

#### `annualCost` : le coût annuel (écran Détail)

Mensuel : prix × 12. Annuel : le prix lui-même. Exemple : 13,49 €/mois → **161,88 €** par an.

#### `formatEuro` : « 107,05 € »

```ts
const euroFormatter = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
```

`Intl` est un outil intégré à JavaScript qui affiche nombres et dates selon les habitudes d'un pays. `'fr-FR'` donne la virgule pour les décimales, une espace pour les milliers et le symbole € après le nombre : 1260.74 devient « 1 260,74 € ». On crée le formateur une seule fois, en dehors de la fonction, pour ne pas le recréer à chaque affichage.

#### `sortSubscriptions` : le tri de la liste

**La règle.** D'abord les actifs, du prochain prélèvement le plus proche au plus lointain. À date égale, par ordre alphabétique. Ensuite les abonnements en pause, par ordre alphabétique.

**Exemple** (le 29 octobre) :

| Abonnement | Prochain prélèvement | Position |
| --- | --- | --- |
| Netflix | 30 octobre | 1 |
| Deezer | 5 novembre | 2 (même date que Spotify, D avant S) |
| Spotify | 5 novembre | 3 |
| Adobe | en pause | 4 |
| Zwift | en pause | 5 |

```ts
const active = subs
  .filter((sub) => !sub.is_paused)
  .map((sub) => ({ sub, time: nextBillingDate(sub, today).getTime() }))
  .sort((a, b) => a.time - b.time || byName(a.sub, b.sub))
  .map(({ sub }) => sub);
const paused = subs.filter((sub) => sub.is_paused).sort(byName);
return [...active, ...paused];
```

- On garde les actifs (`filter`).
- `map` : on calcule une fois la prochaine date de chacun. `getTime()` transforme une date en nombre (des millisecondes), plus simple à comparer.
- `sort((a, b) => …)` : la fonction de tri reçoit deux éléments et renvoie un nombre négatif si `a` doit passer avant `b`, positif sinon. `a.time - b.time` met la date la plus proche en premier. `|| byName(…)` : si les dates sont égales (différence = 0), on départage par le nom.
- `byName` utilise `localeCompare(…, 'fr', { sensitivity: 'base' })`, qui compare deux textes selon l'ordre alphabétique français, sans tenir compte des majuscules ni des accents : « éco » est rangé avec les « e ».
- `[...active, ...paused]` : les trois points « déversent » les deux listes l'une après l'autre dans une nouvelle liste.

`sortSubscriptions<T extends …>` : le `<T>` est un **générique**. La fonction reçoit une liste d'objets de type `T`, qui doivent avoir au moins les colonnes nécessaires au tri, et renvoie une liste du **même** type. Si on lui donne des abonnements complets avec leur tag, on récupère des abonnements complets avec leur tag.

### 2.2 Les vérifications du formulaire : `orbit/src/lib/validation.ts`

Ce fichier contenait déjà les vérifications du compte (doc 03). On y a ajouté celles du formulaire d'abonnement (F2) et du nom de tag (F7). Comme avant, chaque fonction renvoie un message d'erreur, ou rien si tout va bien.

| Champ | Règle | Exemples acceptés | Exemples refusés |
| --- | --- | --- | --- |
| Nom du service | Non vide, 50 caractères maximum | « Netflix » | vide, 51 caractères |
| Prix | Supérieur à 0, 2 décimales maximum, virgule ou point | `9,99` `9.99` `10` | `0` `-5` `9,999` `abc` |
| Site du service | Facultatif. Un domaine valide une fois nettoyé | `https://www.deezer.com` → `deezer.com` | `netflix` (pas d'extension) |
| Nom de tag | Non vide, 30 caractères maximum | « Streaming » | vide, 31 caractères |

**`parsePrice` : transformer le texte tapé en nombre**

```ts
export function parsePrice(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(normalized)) return null;
  const price = Number(normalized);
  return price > 0 ? price : null;
}
```

- `.replace(',', '.')` : remplace la virgule par un point. Les Français tapent « 9,99 », mais JavaScript a besoin de « 9.99 ».
- `/^\d{1,8}(\.\d{1,2})?$/` : une expression régulière (doc 03). Elle se lit : de 1 à 8 chiffres (`\d{1,8}`), éventuellement suivis (`?`) d'un point et de 1 ou 2 chiffres. La limite de 8 chiffres correspond à la colonne `numeric(10, 2)` de la base (doc 02).
- `.test(normalized)` : vrai si le texte correspond au motif.
- `Number(normalized)` : transforme le texte en nombre.
- On renvoie `null` si ce n'est pas un prix valide, ou s'il vaut 0.

**`normalizeWebsite` : nettoyer le site**

```ts
return text.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
```

Les étapes, appliquées l'une après l'autre (on dit qu'on les **enchaîne**) à `" https://www.Deezer.com/fr "` :

| Étape | Résultat |
| --- | --- |
| `trim()` : retire les espaces autour | `https://www.Deezer.com/fr` |
| `toLowerCase()` : tout en minuscules | `https://www.deezer.com/fr` |
| retire `http://` ou `https://` | `www.deezer.com/fr` |
| retire `www.` | `deezer.com/fr` |
| `split('/')[0]` : coupe au premier `/` et garde la première partie | `deezer.com` |

Le cahier des charges demande de retirer automatiquement « https:// » et « www. ». On retire aussi la fin de l'adresse (`/fr`), puisque seul le domaine sert à trouver l'icône.

### 2.3 Les tests : `orbit/__tests__/`

Deux fichiers : `billing-test.ts` (les calculs) et `validation-test.ts` (les vérifications). Le nom doit finir par `-test.ts` pour que jest-expo les trouve. Ils sont rangés hors de `src/app/`, pour qu'Expo Router ne les prenne pas pour des écrans.

Un test se lit presque comme une phrase :

```ts
describe('nextBillingDate', () => {
  it('repart du jour d’origine après un mois court (31 janvier → 31 mars)', () => {
    expect(nextBillingDate(sub({ start_date: '2026-01-31' }), day(2026, 3, 1))).toEqual(day(2026, 3, 31));
  });
});
```

- `describe('nextBillingDate', …)` : un groupe de tests, ici tous ceux de `nextBillingDate`.
- `it('…', () => { … })` : un test, avec sa description. *It* (« il » en anglais) : on lit « it repart du jour d'origine… ».
- `expect(A).toEqual(B)` : « je m'attends à ce que A soit égal à B ». Ici : avec un abonnement du 31 janvier, le 1er mars, la prochaine échéance doit être le 31 mars.
- `sub({ … })` et `day(…)` sont deux petites fonctions d'aide écrites en haut du fichier. `sub` fabrique un abonnement de test, `day(2026, 3, 1)` fabrique le 1er mars 2026.

`it.each([...])` lance le même test sur plusieurs exemples. Pour le rappel, on vérifie 5 dates d'un coup : aujourd'hui, demain, dans 2 jours, dans 7 jours, dans 8 jours.

**Ce qui est vérifié** (45 tests) :

- prochaine échéance : date future, prélèvement aujourd'hui, mensuel, annuel, 31 janvier → 28 février, 31 janvier → 31 mars, 29 février des années bissextiles ;
- rappel : les 5 cas du tableau du cahier des charges ;
- date courte : « 12 nov. » ;
- total : exemple chiffré ci-dessus, exclusion des pauses, arrondi (100 €/an → 8,33 €/mois), liste vide ;
- coût annuel : mensuel et annuel ;
- euros : « 107,05 € » et « 1 260,74 € » ;
- tri : l'exemple du tableau ci-dessus ;
- formulaire : chaque règle, avec des exemples acceptés et refusés.

**Preuve que les tests servent à quelque chose.** On a volontairement cassé la règle, en repartant de l'échéance précédente au lieu de la date d'origine. Résultat : 3 tests ont échoué, dont celui du 31 mars, qui a obtenu le 28 mars. Puis on a remis le bon code, et les 45 tests sont repassés.

### 2.4 La configuration

| Fichier | Changement |
| --- | --- |
| `orbit/package.json` | `jest`, `jest-expo` et `@types/jest` dans `devDependencies` (les outils de développement) ; script `"test": "jest"` ; réglage `"jest": { "preset": "jest-expo" }` |
| `orbit/tsconfig.json` | `"types": ["jest"]` : TypeScript connaît `describe`, `it` et `expect` sans les importer |

Installation, suivant la doc Expo : `npx expo install jest-expo jest @types/jest -- --save-dev`.

---

## 3. Vérifier que ça marche

Depuis le dossier `orbit` :

```bash
npm test
```

Résultat attendu :

```
Test Suites: 2 passed, 2 total
Tests:       45 passed, 45 total
```

- *Test Suites* : les fichiers de tests (2).
- *Tests* : les tests individuels (45).
- *passed* : réussis.

Si un test échoue, Jest affiche son nom, ce qui était attendu (*Expected*) et ce qui a été obtenu (*Received*).

Les commandes habituelles doivent aussi passer : `npx tsc --noEmit` et `npx expo lint`.

---

## 4. Écrire tes propres tests, pas à pas

### 4.1 Comment Jest fonctionne

Quand tu tapes `npm test` :

1. `npm` lit le script `"test": "jest"` dans `package.json` et lance Jest.
2. Jest cherche dans le projet tous les fichiers dont le nom finit par `-test.ts` (réglage de jest-expo).
3. Il exécute chaque `it(…)` un par un. Dans chacun, chaque `expect(…)` compare le résultat obtenu au résultat attendu.
4. Si toutes les comparaisons d'un `it` sont justes, le test est **réussi** (✓ en vert). Sinon, il **échoue** (✕ en rouge).
5. À la fin, Jest affiche le bilan.

Jest n'ouvre pas l'app et ne touche pas à Supabase. Il appelle simplement nos fonctions, comme une calculatrice.

### 4.2 La forme d'un test

Tout test suit le même schéma en trois temps : **préparer**, **agir**, **vérifier**.

```ts
it('description de ce qu’on vérifie', () => {
  // 1. Préparer : les données d'exemple
  const abonnement = sub({ price: 13.49 });

  // 2. Agir : appeler la fonction testée
  const resultat = annualCost(abonnement);

  // 3. Vérifier : comparer au résultat attendu
  expect(resultat).toBe(161.88);
});
```

Les lignes qui commencent par `//` sont des **commentaires** : JavaScript les ignore. Elles servent à expliquer.

### 4.3 Les vérifications les plus utiles

`expect(valeur)` est toujours suivi d'une vérification. Les plus courantes :

| Vérification | Signification | Exemple |
| --- | --- | --- |
| `.toBe(x)` | Est exactement égal à `x`. Pour les nombres, les textes, `true`/`false`, `null` | `expect(reminderLabel(demain, today)).toBe('Demain')` |
| `.toEqual(x)` | A le même contenu que `x`. Pour les dates, les listes, les objets | `expect(nextBillingDate(…)).toEqual(day(2026, 3, 31))` |
| `.toBeNull()` | Vaut `null` | `expect(parsePrice('abc')).toBeNull()` |
| `.toBeUndefined()` | Ne vaut rien. Pour nos validations : pas d'erreur | `expect(validatePrice('9,99')).toBeUndefined()` |
| `.toBeDefined()` | Vaut quelque chose. Pour nos validations : il y a une erreur | `expect(validatePrice('0')).toBeDefined()` |

**Pourquoi `toEqual` pour les dates ?** Deux dates créées séparément sont deux objets distincts, même si elles représentent le même jour. `toBe` vérifie que c'est le même objet, et échouerait. `toEqual` vérifie que le contenu est le même.

### 4.4 Exercice : ajouter un test toi-même

**Objectif :** vérifier qu'un abonnement **annuel** commencé le **29 février 2028** (année bissextile) tombe le **28 février 2029**, puisque 2029 n'a pas de 29 février.

1. Dans VS Code, ouvre `orbit/__tests__/billing-test.ts`.
2. Repère le bloc `describe('nextBillingDate', () => {`. Il se termine par `});` juste avant `describe('reminderLabel'`.
3. Juste **avant** ce `});`, ajoute :

   ```ts
   it('ramène le 29 février au 28 les années non bissextiles', () => {
     const abonnement = sub({ billing_cycle: 'yearly', start_date: '2028-02-29' });
     const resultat = nextBillingDate(abonnement, day(2028, 3, 1));
     expect(resultat).toEqual(day(2029, 2, 28));
   });
   ```

   Ce que ça dit : un abonnement annuel commencé le 29 février 2028 ; on se place le 1er mars 2028 (l'échéance de 2028 est donc passée) ; la prochaine doit être le 28 février 2029.

4. Enregistre (`Cmd + S`).
5. Dans le terminal, depuis le dossier `orbit` : `npm test`.
6. Tu dois voir `Tests: 46 passed, 46 total` : ton test est passé de 45 à 46.

**Pour voir un échec**, remplace `day(2029, 2, 28)` par `day(2029, 3, 1)` et relance `npm test`. Jest affiche :

```
✕ ramène le 29 février au 28 les années non bissextiles

  Expected: 2029-02-28T23:00:00.000Z
  Received: 2029-02-27T23:00:00.000Z
```

Remets la bonne valeur ensuite.

**Pourquoi les heures sont bizarres (23:00 la veille) ?** Jest affiche les dates en heure universelle (UTC), alors qu'elles ont été créées à minuit en heure de Paris. Minuit à Paris en hiver correspond à 23 h la veille en UTC. Ce n'est qu'un affichage : seule la comparaison compte.

### 4.5 Commandes utiles

Depuis le dossier `orbit` :

| Commande | Effet |
| --- | --- |
| `npm test` | Lance tous les tests une fois |
| `npx jest __tests__/billing-test.ts` | Lance seulement les tests d'un fichier |
| `npx jest -t "nextBillingDate"` | Lance seulement les tests dont le nom contient ce texte |
| `npx jest --watch` | Relance les tests à chaque enregistrement d'un fichier. `q` pour quitter |

### 4.6 Quand lancer les tests

- Après avoir modifié `billing.ts` ou `validation.ts` : pour vérifier que rien n'est cassé.
- Avant chaque commit.
- Quand tu trouves un bug de calcul dans l'app : écris d'abord un test qui reproduit le bug (il échoue), corrige le code, et le test passe. Le bug ne pourra plus revenir sans qu'un test le signale.

---

## 5. Ce qui reste à surveiller

- **Les tests tournent sur l'ordinateur, pas sur le téléphone.** L'affichage des euros dépend du moteur JavaScript. L'ordinateur et le téléphone devraient donner le même résultat, « 107,05 € », mais on le vérifiera à l'écran à l'étape 06.
- **Pas encore utilisé dans l'interface.** Ces fonctions seront branchées à partir de l'étape 06.

---

## Pour aller plus loin

- Tests unitaires avec Expo : https://docs.expo.dev/develop/unit-testing/
- date-fns : https://date-fns.org/docs (documentation des fonctions `addMonths`, `differenceInCalendarDays`, `parseISO`, lue directement dans les fichiers de la version installée, 4.4.0)
- `Intl.NumberFormat` : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
- Erreurs d'arrondi des nombres à virgule : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Number
