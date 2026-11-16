# Étape 14 — Le profil complet, le budget et les exemples

## En une phrase

L'onglet **Profil** est complet : identité, apparence, prénom, nom et **budget mensuel** modifiables, rappels et sécurité (affichés), « Charger les exemples », « Vider la liste ». Le budget sert ensuite partout : barre de budget sur l'accueil, alerte dans le formulaire, part du budget dans la fiche. Un compte vide peut se remplir en un geste avec **7 exemples**.

Ce sont les fonctionnalités F9 (Profil) et F10 (État vide et exemples) du cahier des charges.

---

## 1. Les notions à connaître

Déjà vus : métadonnées du compte `user_metadata` (doc 08b), session et `onAuthStateChange` (doc 03), contexte (doc 03), thème et `ThemeProvider` (doc 08b), toast et « Annuler » (doc 12), liste d'écouteurs (doc 12), `Modal` et fenêtre de confirmation (doc 10), fonction pure et test (doc 04).

**Enregistrer en quittant le champ**
Pas de bouton « Enregistrer » dans le profil : dès qu'on quitte un champ (on en touche un autre, ou on ferme le clavier), l'app enregistre ce qui a changé. C'est l'événement `onEndEditing` du champ de texte.

**Interrupteur (switch)**
Un bouton à deux positions, allumé ou éteint, comme un interrupteur de lampe. React Native en fournit un natif, `Switch`, qui a l'apparence habituelle de l'iPhone ou d'Android, et que VoiceOver annonce « interrupteur, désactivé ».

**Insertion en lot**
Ajouter plusieurs lignes d'un coup dans une table, en une seule requête. On passe à Supabase une **liste** au lieu d'un seul objet. C'est plus rapide que 7 requêtes l'une après l'autre, et tout réussit ou tout échoue ensemble.

**Données d'exemple**
De vrais abonnements, créés pour voir l'app remplie sans tout saisir. Une fois ajoutés, ils se modifient et se suppriment comme les autres.

---

## 2. Ce que l'on voit à l'écran

**Le profil**, de haut en bas :

1. « Profil », puis le titre « Compte et paramètres ».
2. **La carte d'identité**, sombre : les initiales sur un rond lime, le prénom et le nom, l'e-mail ; puis trois chiffres : le nombre d'abonnements, la part du budget (« 68 % », en orange au-delà de 100 %, « — » sans budget) et « membre depuis nov. 2026 ».
3. **Apparence** : Auto, Clair, Sombre, chacun avec son icône.
4. **Informations** : Prénom et Nom côte à côte ; l'E-mail grisé avec un cadenas et « L'e-mail sert à te connecter, il ne se modifie pas ici. » ; le **Budget mensuel (facultatif)** avec « € » et « Sert à la part du budget et à l'alerte de dépassement. ».
5. **Rappels** : « Rappels avant prélèvement », « Notification à 9 h 00 », un interrupteur, puis « 3 jours avant », « La veille » (cochés), « Le jour même ». Le tout est grisé : il sera branché à l'étape 15.
6. **Sécurité** : « Verrouiller avec Face ID » (« … avec l'empreinte » sur Android) et « Demandé à l'ouverture et après 30 s en arrière-plan. ». Grisé : étape 16.
7. **Données** : « Charger les exemples », « Vider la liste » (en rouge), « Revoir la présentation » (inactif jusqu'à l'étape 17).
8. « Se déconnecter » et « Orbit 1.0.0 ».

**Le budget ailleurs :**

| Où | Avec un budget | Sans budget |
| --- | --- | --- |
| Accueil, sous le total | Une barre et « 68 % de ton budget de 150 € » ; au-delà : barre pleine orange et « 12,00 € au-dessus de ton budget » | Le lien « Définir un budget », qui ouvre le profil |
| Formulaire | « Ton total passera à 112,00 €, au-dessus de ton budget de 100 € » en orange si on dépasse | « Ton total passera à 107,05 € par mois » |
| Fiche | La part du budget de l'abonnement | « Aucun budget défini » ; toucher la carte ouvre le profil |
| Profil | « 68 % du budget » | « — » |

Pour un essai, la phrase du formulaire devient « Gratuit jusqu'au 21 nov., puis 13,49 € / mois ».

**Vider la liste** : une fenêtre « Vider la liste ? », « 12 abonnements seront supprimés. Tes tags restent. Tu pourras annuler pendant 5 secondes. », boutons « Annuler » et « Vider ». Puis le toast « Liste vidée » avec « Annuler ».

**L'état vide de l'accueil** a maintenant deux boutons : « Ajouter un abonnement » et « Essayer avec des exemples ».

---

## 3. Ce qui a été fait

### 3.1 Les règles du budget : `orbit/src/lib/billing.ts` et `validation.ts`

**L'état du budget.**

```ts
export function budgetStatus(total: number, budget: number | null): BudgetStatus | null {
  if (!budget || budget <= 0) return null;
  const percent = Math.round((total / budget) * 100);
  return { percent, fill: Math.min(100, percent), over: total > budget ? Math.round((total - budget) * 100) / 100 : 0 };
}
```

- `null` sans budget : chaque écran affiche alors sa version « sans budget ».
- `percent` : la part utilisée, arrondie. Elle peut dépasser 100.
- `fill` : le remplissage de la barre, plafonné à 100 avec `Math.min(100, …)`. Une barre ne peut pas être plus que pleine.
- `over` : de combien on dépasse, en euros, arrondi au centime ; 0 sous le budget.

**Exemple.** Total 102 €, budget 150 € : 68 %, barre à 68 %, 0 € de dépassement. Total 112 €, budget 100 € : 112 %, barre pleine, 12,00 € au-dessus.

**Le budget s'écrit sans centimes s'il est rond.**

```ts
export function formatBudget(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
```

`Number.isInteger(amount)` : vrai pour 150, faux pour 150,50. On obtient « 150 € » ou « 150,50 € », comme la maquette, plus lisible que « 150,00 € ».

**La phrase du formulaire.**

```ts
export function totalAfterLine(input): { text: string; over: boolean } {
  const { after, budget, price, billingCycle, trialEnd } = input;
  if (trialEnd) return { text: `Gratuit jusqu’au ${formatShortDate(trialEnd)}, puis …`, over: false };
  if (budget && budget > 0 && after > budget) {
    return { text: `Ton total passera à ${formatEuro(after)}, au-dessus de ton budget de ${formatBudget(budget)}`, over: true };
  }
  return { text: `Ton total passera à ${formatEuro(after)} par mois`, over: false };
}
```

- Un essai passe en premier : il n'ajoute rien au total, donc la phrase rappelle plutôt quand il deviendra payant.
- `over: true` dit à l'écran d'afficher la phrase en orange. L'ajout reste possible, comme le demande le cahier : l'alerte informe, elle n'empêche pas.

**Le budget saisi** :

```ts
export function validateBudget(text: string): string | undefined {
  if (!text.trim()) return undefined;
  if (parsePrice(text) === null) return 'Indique un montant, par ex. 100.';
}
```

Champ vide : pas d'erreur, c'est « pas de budget ». Sinon, mêmes règles qu'un prix (`parsePrice`, doc 04) : supérieur à 0, deux décimales au plus, virgule ou point. La maquette n'avait pas de message pour ce cas ; celui-ci reprend la forme du message du prix, et il est listé dans le document pour l'IA de design.

### 3.2 Lire et écrire le profil

**Lire : `orbit/src/hooks/use-profile.ts` (nouveau).**

```ts
export function useProfile() {
  const { session } = useSession();
  const user = session?.user;
  const metadata = user?.user_metadata ?? {};
  const budget = Number(metadata.monthly_budget);
  return {
    firstName: String(metadata.first_name ?? ''),
    lastName: String(metadata.last_name ?? ''),
    email: user?.email ?? '',
    createdAt: user?.created_at ?? null,
    budget: budget > 0 ? budget : null,
  };
}
```

- Un petit hook qui va chercher ces informations dans la **session** (doc 03), au lieu de les relire dans chaque écran.
- `String(… ?? '')` : un texte vide si le prénom manque, pour ne jamais afficher « undefined ».
- `budget > 0 ? budget : null` : sans budget, `Number(undefined)` donne `NaN`, et `NaN > 0` est faux : on obtient bien `null`.
- L'accueil, le formulaire, la fiche et le profil l'utilisent tous. La fiche lisait le budget à la main depuis l'étape 11 : elle passe aussi par ce hook.

**Écrire : `updateProfile`, dans `orbit/src/lib/auth.ts`.**

```ts
export async function updateProfile(profile: Profile): Promise<void> {
  const { error } = await supabase.auth.updateUser({
    data: { first_name: profile.firstName, last_name: profile.lastName, monthly_budget: profile.monthlyBudget },
  });
  if (error) throw new Error('Ça n’a pas marché, réessaie.');
}
```

- `supabase.auth.updateUser({ data: … })` : la méthode que le cahier des charges désigne pour écrire les métadonnées du compte.
- On envoie toujours les **trois** clés, même si une seule a changé : la fiche du compte reste complète, sans dépendre de la façon dont Supabase fusionne les anciennes et les nouvelles valeurs.
- `monthly_budget: null` efface le budget.

**Comment tous les écrans suivent.** Après `updateUser`, Supabase prévient l'app qu'il y a une nouvelle version du compte (événement `USER_UPDATED`). L'écouteur `onAuthStateChange` de `SessionProvider` (doc 03) range la nouvelle session, et tout écran qui utilise `useProfile` se redessine : l'en-tête du profil, la barre de l'accueil, la fiche. Aucun code de plus n'a été nécessaire.

**Ce que fait la base, ce que fait l'app.** Supabase garde les métadonnées dans sa table des comptes (`auth.users`) : aucune table n'a été créée. L'app calcule tout le reste (part du budget, dépassement) à partir du total, comme le veut la règle « rien de calculé n'est stocké ».

### 3.3 L'écran Profil : `orbit/src/app/(app)/(tabs)/profile.tsx`

**Les champs gardent leur propre état** pendant la saisie, préremplis depuis le profil :

```tsx
const [firstName, setFirstName] = useState(profile.firstName);
const [budgetText, setBudgetText] = useState(profile.budget ? String(profile.budget).replace('.', ',') : '');
```

Le budget s'écrit avec une virgule, « 150,5 » plutôt que « 150.5 », comme on le tape.

**L'enregistrement en quittant un champ :**

```tsx
async function save() {
  const monthlyBudget = budgetText.trim() ? parsePrice(budgetText) : null;
  if (budgetError) return;
  const unchanged = firstName.trim() === profile.firstName && lastName.trim() === profile.lastName && monthlyBudget === profile.budget;
  if (unchanged) return;
  try {
    await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim(), monthlyBudget });
  } catch {
    showToast({ message: ERROR_MESSAGE, error: true, action: { label: 'Réessayer', onPress: save } });
  }
}
```

- Chaque champ reçoit `onEndEditing={save}` : la fonction tourne quand on le quitte.
- Rien n'est envoyé si le budget est invalide, ni si rien n'a changé : on évite une requête inutile à chaque fois qu'on touche un champ.
- En cas d'échec, le toast d'erreur de l'étape 12 propose « Réessayer ».

**L'apparence** réutilise le `SegmentedControl` (doc 08), qui accepte maintenant une icône par option, et le `ThemeProvider` de l'étape 08b :

```tsx
<SegmentedControl options={APPEARANCE} value={preference} onChange={setPreference} label="Thème" />
```

`setPreference` change le thème tout de suite et le garde dans AsyncStorage : il n'y avait plus qu'à le relier à ces trois boutons.

**Les chiffres de l'en-tête :**

- `initials` : la première lettre du prénom et du nom, en majuscules (« LM »), ou « ? ».
- `memberSince` : `format(parseISO(profile.createdAt), 'MMM yyyy', { locale: fr })` donne « nov. 2026 ». `MMM` est le mois abrégé.
- La part du budget vient de `budgetStatus` ; orange (`warningOnNight`) au-delà du budget.

**Rappels et Sécurité** sont dessinés comme dans la maquette, mais inactifs :

```tsx
<Switch value={false} disabled aria-label="Rappels avant prélèvement" />
```

`disabled` : l'interrupteur est grisé et ne réagit pas. Les trois moments sont affichés avec leur choix par défaut (3 jours avant et la veille cochés), à 45 % d'opacité. Les étapes 15 et 16 les rendront actifs.

**« Vider la liste »** ouvre la fenêtre de confirmation dans un `Modal`, comme la suppression d'un abonnement (doc 12). Rien ne se passe si la liste est déjà vide.

**Le reste :** un `KeyboardAvoidingView` pour que le clavier ne cache jamais le champ du budget (doc 08b), et un `ToastHost` pour les toasts de l'écran.

### 3.4 Les exemples : `orbit/src/lib/examples.ts` (nouveau)

**Les tags et les 7 abonnements** viennent de la maquette :

```ts
export const EXAMPLE_TAGS = [
  { name: 'Streaming', color: 'coral' },
  { name: 'Musique', color: 'plum' },
  { name: 'Internet & Tél.', color: 'indigo' },
  { name: 'Cloud', color: 'ocean' },
  { name: 'Sport', color: 'amber' },
];
```

Chaque exemple porte `dueIn`, le nombre de jours avant sa prochaine échéance, choisi pour montrer chaque rappel de la liste : iCloud+ 0 (« Aujourd'hui »), Netflix 1 (« Demain »), Spotify 3 (orange), Box internet 6, Forfait mobile 15 (date grise), Disney+ essai de 5 jours, Salle de sport en pause depuis 66 jours.

**« Datés à partir du jour même »** (cahier des charges) :

```ts
export function buildExamples(today: Date, tagIdByName: Record<string, string>): ExampleRow[] {
  return EXAMPLES.map((example) => {
    const due = addDays(today, example.dueIn);
    const start = example.trial ? due : subMonths(due, 12);
    return {
      …,
      start_date: format(start, 'yyyy-MM-dd'),
      tag_id: tagIdByName[example.tag] ?? null,
      is_paused: example.pausedFor !== undefined,
      paused_at: example.pausedFor !== undefined ? subDays(today, example.pausedFor).toISOString() : null,
    };
  });
}
```

- `due = addDays(today, example.dueIn)` : la prochaine échéance voulue (date-fns).
- `subMonths(due, 12)` : la date d'origine, un an plus tôt. Pourquoi pas `due` directement ? Pour donner un **historique** aux exemples. La salle de sport en pause a ainsi déjà « économisé » des échéances : la carte « Tes économies » des statistiques n'est pas vide.
- Pour l'essai, `start_date` est la **fin de l'essai** (règle du cahier) : `due` lui-même.
- `tagIdByName[example.tag]` : l'identifiant du tag à partir de son nom (`Record<string, string>` = un objet nom → identifiant).
- `Record<…>` : un objet dont toutes les clés sont du même type (ici du texte) et toutes les valeurs aussi.

**Exemple.** Aujourd'hui le 16 novembre : iCloud+ commence le 16 novembre 2025 et sa prochaine échéance est aujourd'hui ; Netflix commence le 17 novembre 2025, prochaine échéance demain ; Disney+ finit son essai le 21 novembre.

**Le chargement**, dans `use-subscription-actions.ts` (doc 12) :

```ts
const missing = EXAMPLE_TAGS.filter((example) => !tags.some((tag) => same(tag.name, example.name)));
const allTags = [...tags, ...(await createTags(missing))];
const tagIdByName = Object.fromEntries(EXAMPLE_TAGS.map((example) => [example.name, allTags.find(…)?.id ?? '']));
await insertSubscriptions(buildExamples(new Date(), tagIdByName));
```

1. `missing` : les tags d'exemple qui n'existent pas encore. `same` compare les noms sans tenir compte des majuscules ni des accents : ton « Streaming » et ton « Musique » sont réutilisés, pas doublés. Le cahier le demande : « crée les tags manquants ».
2. `createTags(missing)` crée les autres d'un coup (insertion en lot, `.insert(liste).select()`), et les renvoie avec leur identifiant.
3. `Object.fromEntries(…)` transforme une liste de paires `[nom, identifiant]` en objet `{ Streaming: '…', Cloud: '…' }`.
4. `insertSubscriptions(…)` insère les 7 abonnements d'un coup. Comme toute modification, elle prévient les écrans (doc 12) : l'accueil se remplit tout seul.
5. Le toast « 7 exemples ajoutés » confirme.

**« Vider la liste »** :

```ts
await deleteSubscriptions(subs.map((sub) => sub.id));
showToast({ message: 'Liste vidée', action: { label: 'Annuler', onPress: () => undo(() => restoreSubscriptions(subs)) } });
```

- `deleteSubscriptions` supprime en une requête toutes les lignes dont l'identifiant est dans la liste (`.delete().in('id', ids)`). Supabase demande un filtre pour toute suppression : `.in('id', ids)` en est un, et la RLS garantit de toute façon qu'on ne touche qu'à ses propres lignes.
- Les tags ne sont pas touchés, comme le précise le cahier.
- « Annuler » recrée tout à l'identique. `restoreSubscription` (doc 12) est devenu `restoreSubscriptions`, qui accepte une liste : la suppression d'un seul abonnement lui passe une liste d'un élément.

### 3.5 Les autres écrans

- **Carte du total** (`total-card.tsx`) : reçoit `budget` et `onSetBudget`. Avec un budget, la barre (6 points de haut) se remplit à `status.fill` % ; en orange avec un triangle d'alerte au-delà. Le texte dit toujours l'information : la couleur ne fait que la renforcer, comme le demande la checklist d'accessibilité. Sans budget, « Définir un budget » (souligné, 44 points de haut) appelle `router.navigate('/profile')`.
- **Formulaire** : la phrase du pied vient de `totalAfterLine`, en orange si `over`. `aria-live="polite"` fait relire la phrase par TalkBack quand elle change.
- **Fiche** : la carte « Part du budget » est un `Pressable`. Sans budget, la toucher ouvre le profil ; avec un budget, elle est inactive (`disabled`).
- **Accueil** : le bouton « Essayer avec des exemples » dans l'état vide.

---

## 4. Règles métier appliquées

| Règle (cahier des charges) | Exemple |
| --- | --- |
| Budget facultatif, dans le profil | Champ vide → pas de barre, lien « Définir un budget » |
| Part du budget = total ÷ budget, arrondi | 102 € ÷ 150 € → 68 % |
| Barre plafonnée à 100 %, orange au-delà | 112 € pour 100 € → pleine, « 12,00 € au-dessus de ton budget » |
| Alerte du formulaire, ajout toujours possible | « Ton total passera à 112,00 €, au-dessus de ton budget de 100 € » |
| « Vider la liste » garde les tags, avec confirmation | 12 abonnements supprimés, les 5 tags restent ; « Annuler » recrée tout |
| Les exemples créent les tags manquants | Streaming existe déjà → réutilisé ; Cloud n'existe pas → créé |
| Exemples datés à partir du jour même | iCloud+ « Aujourd'hui », Netflix « Demain », Disney+ essai de 5 jours |

---

## 5. Les tests : `orbit/__tests__/budget-examples-test.ts` (nouveau)

12 tests (117 en tout) :

- `budgetStatus` : part et remplissage, barre plafonnée et dépassement, `null` sans budget ;
- `formatBudget` : « 150 € » et « 150,50 € » ;
- `validateBudget` : vide accepté, montants acceptés, texte et 0 refusés ;
- `totalAfterLine` : nouveau total, alerte de budget, phrase d'un essai ;
- exemples : les 7 noms et leurs tags, datés à partir du jour même, Disney+ en essai de 5 jours, la salle de sport en pause avec 59,98 € déjà économisés.

---

## 6. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (117 tests). Puis `npx expo start --port 8082` et la touche **i**.

### Résultats (16 novembre 2026, simulateur iPhone 17)

| Test | Résultat |
| --- | --- |
| Profil : en-tête, apparence appliquée tout de suite | Validé par toi |
| Prénom et budget enregistrés en quittant le champ ; l'en-tête, l'accueil et la fiche suivent | Validé par toi |
| Barre de budget, passage en orange au-delà, lien « Définir un budget » | Validé par toi |
| Alerte de budget dans le formulaire | Validé par toi |
| « Vider la liste », confirmation, « Annuler » | Validé par toi |
| « Charger les exemples » et « Essayer avec des exemples » | Validé par toi |

---

## 7. Ce qui reste à surveiller

- **Rappels, Sécurité, « Revoir la présentation »** : affichés mais inactifs jusqu'aux étapes 15, 16 et 17.
- **Lien « Définir un budget »** : il ouvre le profil, sans placer le curseur dans le champ budget.
- **Charger les exemples deux fois** ajoute deux fois les 7 abonnements (les tags, eux, ne sont pas doublés). Le cahier ne l'interdit pas ; à discuter si besoin.
- **Animations** : la barre qui se remplit, la part du budget qui défile, le fondu du changement de thème. Étape 17.
- **Android** : non testé sur l'émulateur.

---

## 8. Pour l'expliquer à l'oral

« Le prénom, le nom et le budget ne sont pas dans une table : ils vivent dans les **métadonnées du compte** Supabase, qu'on écrit avec `supabase.auth.updateUser({ data })`. Le profil enregistre quand on quitte un champ, sans bouton, et seulement si quelque chose a changé. Après l'enregistrement, Supabase envoie un événement que notre `SessionProvider` écoute déjà : la session se met à jour, et tous les écrans qui lisent le profil avec le hook `useProfile` se redessinent seuls.

Le budget n'est qu'une donnée saisie : la part utilisée, la barre plafonnée à 100 % et le dépassement sont **calculés** par des fonctions pures testées. L'alerte du formulaire informe sans bloquer.

Les exemples sont fabriqués par une fonction pure, `buildExamples`, qui les date à partir d'aujourd'hui, puis insérés en lot. Les tags qui existent déjà sont réutilisés, les autres créés. « Vider la liste » supprime les abonnements mais garde les tags, avec une confirmation puis un toast « Annuler », comme toute action destructrice. »

---

## Pour aller plus loin

- Mettre à jour le compte (`updateUser`) : https://supabase.com/docs/reference/javascript/auth-updateuser
- Supprimer plusieurs lignes (`delete`, `in`) : https://supabase.com/docs/reference/javascript/delete
- Insérer plusieurs lignes : https://supabase.com/docs/reference/javascript/insert
- `Switch` : https://reactnative.dev/docs/switch
- `TextInput` (`onEndEditing`, `editable`) : https://reactnative.dev/docs/textinput
- `Intl.NumberFormat` : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
