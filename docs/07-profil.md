# Étape 07 — Profil

## En une phrase

Un écran Profil, ouvert depuis l'onglet **Profil** de la barre du bas de l'accueil (doc 06), affiche l'e-mail du compte et sa date de création, avec en dessous le bouton « Se déconnecter ».

**Écart avec le cahier des charges :** il ne prévoit pas d'écran Profil en V1 et place la déconnexion sur l'accueil. Ce Profil a été ajouté à ta demande. Il reste minimal : nom, budget et thème restent hors V1.

---

## 1. Les notions à connaître

Déjà vus : écran, JSX, styles, flexbox, `Link` (doc 06) ; session, `useSession`, routes protégées (doc 03).

**En-tête de navigation (header)**
La barre en haut d'un écran, avec son titre et le bouton retour (la flèche `<`). Elle est fournie par la pile de navigation (`Stack`, doc 00).

---

## 2. Ce qui a été fait

### 2.1 L'écran : `orbit/src/app/(app)/profile.tsx`

```tsx
const { session } = useSession();
const user = session?.user;
```

- `useSession()` : le hook de la doc 03, qui donne la session de la personne connectée.
- `session?.user` : les informations du compte. Le `?.` (doc 01) évite une erreur si `session` est vide, ce qui ne devrait pas arriver ici puisque l'écran est protégé.

`user` contient notamment `email` et `created_at`, la date de création du compte, fournie par Supabase Auth (doc 03).

```tsx
<AppText variant="bodyLg">{user?.email}</AppText>
```

On affiche l'e-mail.

```tsx
{format(parseISO(user.created_at), 'd MMMM yyyy', { locale: fr })}
```

La date arrive sous forme de texte technique (`2026-10-29T10:52:14.123Z`). `parseISO` la transforme en date (doc 04), puis `format` l'écrit en français. `d MMMM yyyy` : jour, mois en toutes lettres, année sur 4 chiffres → « 29 octobre 2026 ».

```tsx
<Button label="Se déconnecter" variant="danger" onPress={signOut} />
```

- `variant="danger"` : le bouton rose à texte rouge (doc 01), qui signale une action qui fait sortir de l'app.
- `onPress={signOut}` : la fonction de la doc 03. On la passe **par son nom, sans parenthèses**, puisqu'elle n'a pas besoin de paramètre (doc 06, section 2.6).

### 2.2 Comment la déconnexion ramène à l'écran Connexion

Aucun code de l'écran Profil ne dit « va sur Connexion ». Voici ce qui se passe :

1. `signOut()` demande à Supabase de fermer la session et efface le jeton gardé sur le téléphone.
2. Supabase prévient l'app : l'écouteur `onAuthStateChange` de `use-session.tsx` reçoit l'événement « déconnecté », et la session passe à `null` (doc 03).
3. Le vigile de `_layout.tsx` voit qu'il n'y a plus de session : le groupe `(app)` devient interdit, et Connexion devient autorisé.
4. Expo Router affiche automatiquement l'écran Connexion.

C'est l'intérêt d'avoir centralisé la session : la déconnexion fonctionne de la même façon, d'où qu'on la déclenche.

### 2.3 L'en-tête avec le bouton retour : `orbit/src/app/(app)/_layout.tsx`

Les autres écrans n'ont pas d'en-tête : ils dessinent le leur (doc 01). Pour le Profil, on active l'en-tête natif, qui fournit le titre et la flèche de retour :

```tsx
<Stack screenOptions={{ headerShown: false, … }}>
  <Stack.Screen name="profile" options={{ headerShown: true, title: 'Profil' }} />
</Stack>
```

- `screenOptions` : les réglages par défaut de **tous** les écrans du groupe. En-tête caché, et, quand il est affiché, fond crème, pas de trait de séparation (`headerShadowVisible: false`), couleur `ink`, police Space Grotesk pour le titre.
- `headerBackButtonDisplayMode: 'minimal'` : le bouton retour n'affiche que la flèche, sans texte.
- `<Stack.Screen name="profile" options={{ … }} />` : des réglages pour **un** écran précis. `name` correspond au nom du fichier (`profile.tsx`). Ici, on y affiche l'en-tête avec le titre « Profil ».

**Pourquoi l'en-tête natif ?** Il se comporte exactement comme dans les autres apps du téléphone : flèche à gauche, retour par glissement depuis le bord gauche sur iPhone, bouton retour du téléphone sur Android. Le recoder à la main serait plus long et moins fiable.

---

## 3. Vérifier que ça marche

| Action | Résultat attendu |
| --- | --- |
| Accueil > onglet **Profil** de la barre du bas | Écran **Profil** avec ton e-mail et la date de création. **Vérifié le 29/10** |
| Flèche `<` en haut à gauche (ou glisser depuis le bord gauche) | Retour à l'accueil |
| « Se déconnecter » | Écran **Connexion**. **Vérifié le 29/10** |
| Fermer puis rouvrir l'app | Toujours l'écran Connexion : la déconnexion est gardée |

Une fois déconnectée, vérifie les erreurs de l'étape 03 :

| Action | Message attendu |
| --- | --- |
| Se connecter avec un mauvais mot de passe | « E-mail ou mot de passe incorrect. » **Vérifié le 29/10** |
| S'inscrire avec ton e-mail déjà utilisé | « Un compte existe déjà avec cet e-mail. » **Vérifié le 29/10** |
| S'inscrire avec deux mots de passe différents | « Les mots de passe ne correspondent pas. » **Vérifié le 29/10** |
| Se connecter avec le bon mot de passe | Retour à l'accueil |

---

## 4. Ce qui reste à surveiller

- **Écart volontaire avec le cahier des charges** (voir en haut).
- **Testé sur simulateur iPhone uniquement.**

---

## Pour aller plus loin

- Réglages de l'en-tête (options de `Stack`) : https://docs.expo.dev/router/advanced/stack/
- `signOut` : https://supabase.com/docs/reference/javascript/auth-signout
- Formats de date date-fns : https://date-fns.org/docs/format
