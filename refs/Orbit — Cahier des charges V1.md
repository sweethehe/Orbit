# Orbit — Cahier des charges V1

Oct 27, 2026 · @Maelle

## Contexte et objectif

Orbit est une application mobile qui regroupe tous les abonnements d'une personne et lui montre ce qu'elle paie chaque mois et quand tombe le prochain prélèvement.

Elle est développée en React Native avec Supabase comme base de données, dans le cadre du TP de développement mobile. Les maquettes et le design system Orbit déjà réalisés servent de référence visuelle.

Cette V1 vise le plus simple qui fonctionne de bout en bout : créer un compte, saisir ses abonnements, les voir triés par date et filtrés par tag, les modifier, les mettre en pause ou les supprimer.

## Choix retenus pour la V1

Chaque point flou est tranché par l'option la plus simple ; tous pourront évoluer ensuite.

| Sujet | Choix V1 |
| --- | --- |
| Tags | Créés librement par l'utilisateur : un nom et une couleur choisie dans une palette de 8. Un seul tag par abonnement, facultatif. |
| Suppression d'un tag | Ses abonnements sont conservés et passent « sans tag ». |
| Date saisie | La date du premier prélèvement. L'app calcule toute seule la prochaine échéance. |
| Fréquences | Mensuelle ou annuelle uniquement. |
| Icône | L'utilisateur saisit le site du service (ex. netflix.com) ; l'app affiche son favicon. Sans site, ou si l'image ne charge pas : la première lettre du nom. |
| Total mensuel | Mensuels + annuels divisés par 12. Les abonnements en pause sont exclus. |
| Devise | Euro uniquement. |
| Pause | Un simple interrupteur. À la reprise, la prochaine échéance est recalculée à partir du calendrier d'origine. |
| Rappels | Libellés dans l'app seulement (« Demain », « Dans 3 jours »). Pas de notifications push. |
| Compte | Obligatoire, par e-mail et mot de passe avec Supabase Auth. Le prénom et le nom sont demandés à l'inscription. |
| Hors connexion | Non géré : l'app a besoin d'internet. |
| Suppression d'un abonnement | Définitive, après une confirmation. |
| Historique des paiements | Non conservé. |
| Navigation | Une barre d'onglets en bas avec deux onglets : Accueil et Profil. |
| Apparence | Trois choix dans le profil : Auto (suit le réglage du téléphone, par défaut), Clair ou Sombre. |

## Fonctionnalités

La V1 couvre sept fonctionnalités, toutes liées au compte de l'utilisateur connecté.

### F1 — Compte

- Créer un compte avec prénom, nom, e-mail et mot de passe (6 caractères minimum).
- Se connecter, rester connecté entre deux ouvertures de l'app.
- Se déconnecter depuis le profil (F8).

### F2 — Créer un abonnement

| Champ | Obligatoire | Règle |
| --- | --- | --- |
| Nom du service | Oui | Texte non vide, 50 caractères maximum |
| Prix (€) | Oui | Supérieur à 0, 2 décimales maximum, virgule ou point acceptés |
| Fréquence | Oui | Mensuelle (par défaut) ou annuelle |
| Date du premier prélèvement | Oui | Choisie dans un sélecteur de date, aujourd'hui par défaut |
| Tag | Non | Un tag existant, ou création d'un nouveau tag depuis le formulaire |
| Site du service | Non | Un domaine valide (ex. deezer.com) ; « https:// » et « www. » sont retirés automatiquement |

Un message d'erreur s'affiche sous chaque champ invalide et le bouton « Ajouter » reste sans effet tant qu'un champ obligatoire est invalide.

### F3 — Accueil

- Le total mensuel en haut de l'écran.
- La rangée des tags créés par l'utilisateur, qui défile horizontalement, précédée de « Tous ». Il n'existe aucun tag au départ : la rangée n'apparaît qu'une fois le premier tag créé.
- La liste des abonnements, du prochain prélèvement le plus proche au plus lointain. Chaque ligne affiche : icône, nom, rappel relatif, date du prélèvement, montant et unité (« / mois » ou « / an »).
- Un bouton « + » pour ajouter un abonnement.
- Si l'utilisateur n'a aucun abonnement : l'état vide décrit en F9, à la place du total, des tags et de la liste.
- En bas de l'écran, la barre d'onglets Accueil · Profil, toujours visible sur ces deux pages.

### F4 — Filtrer par tag

- Toucher un tag filtre la liste de l'accueil sur ce tag. Toucher « Tous » retire le filtre.
- Le total mensuel reste celui de tous les abonnements, quel que soit le filtre.
- Si un tag ne contient aucun abonnement : « Aucun abonnement » suivi du nom du tag, le texte « Rien dans cette catégorie pour l'instant. » et un bouton « Voir tous » qui retire le filtre.

### F5 — Détail d'un abonnement

- Toucher une ligne ouvre son détail : icône, nom, tag, montant, fréquence, prochain prélèvement et coût annuel.
- Le détail propose quatre actions : Modifier, Mettre en pause ou Reprendre, Supprimer.

### F6 — Modifier, mettre en pause, reprendre, supprimer

- Modifier ouvre le formulaire de F2 prérempli, avec les mêmes règles.
- Mettre en pause grise l'abonnement, l'exclut du total et le place en bas de la liste avec la mention « En pause ».
- Reprendre le remet dans le total et dans l'ordre normal.
- Supprimer demande une confirmation, puis efface l'abonnement définitivement.

### F7 — Gérer les tags

- Créer un tag (nom unique pour l'utilisateur, couleur).
- Renommer, changer la couleur ou supprimer un tag, depuis un appui long sur le tag dans l'accueil.

### F8 — Profil

L'onglet Profil reprend l'écran de la maquette, sans le budget ni la section Données.

- En-tête : initiales dans un cercle, prénom et nom, e-mail, nombre d'abonnements.
- Informations : prénom et nom modifiables, enregistrés à la sortie du champ ; e-mail affiché, non modifiable en V1.
- Apparence : un choix Auto / Clair / Sombre (Auto par défaut, qui suit le réglage du téléphone), appliqué immédiatement à toute l'app et gardé sur le téléphone.
- Un bouton « Se déconnecter », qui ramène à l'écran de connexion.

### F9 — État vide

Quand l'utilisateur n'a encore aucun abonnement, l'accueil affiche l'état vide de la maquette, en thème clair comme en sombre, avec la barre d'onglets toujours visible.

- Une illustration d'orbite au centre de l'écran.
- Le titre « Rien en orbite pour l'instant ».
- Le texte « Ajoute ton premier abonnement : Orbit calcule ton total et te prévient avant chaque prélèvement. »
- Un bouton « Ajouter un abonnement », qui ouvre le formulaire.

Le bouton « Essayer avec des exemples » de la maquette n'est pas repris en V1. Aucun tag n'est affiché dans cet état, puisque l'utilisateur n'en a pas encore créé.

## Règles de calcul

Toutes les valeurs affichées se calculent dans l'app à partir de la date du premier prélèvement ; rien de calculé n'est stocké en base.

### Prochaine échéance

1. Partir de la date du premier prélèvement.
2. Tant que cette date est avant aujourd'hui, ajouter 1 mois (mensuel) ou 1 an (annuel).
3. La première date égale ou postérieure à aujourd'hui est la prochaine échéance.

Si le jour n'existe pas dans le mois visé, on prend le dernier jour du mois : un abonnement du 31 janvier est prélevé le 28 (ou 29) février, puis le 31 mars. Le calcul repart toujours du jour d'origine, pour ne pas glisser au 28 chaque mois.

### Rappel relatif

| Jours avant le prélèvement | Libellé affiché |
| --- | --- |
| 0 | Aujourd'hui |
| 1 | Demain |
| 2 à 7 | Dans X jours |
| Plus de 7 | Aucun libellé, seulement la date (ex. « 12 nov. ») |

Les dates s'affichent au format français, dans le fuseau horaire du téléphone.

### Tri de la liste

- Abonnements actifs d'abord, du prochain prélèvement le plus proche au plus lointain.
- À date égale, par ordre alphabétique du nom.
- Abonnements en pause ensuite, par ordre alphabétique.

### Total mensuel

Total mensuel = somme des prix mensuels + somme des prix annuels ÷ 12, sur les abonnements actifs uniquement. Il est arrondi au centime et affiché en euros (ex. « 107,05 € »).

Le coût annuel du détail vaut prix × 12 pour un mensuel, et le prix lui-même pour un annuel.

### Icône

- Avec un site renseigné : l'image vient d'un service public de favicons, à partir du domaine (ex. `https://www.google.com/s2/favicons?domain=netflix.com&sz=128`).
- Sans site, ou si l'image ne charge pas : un cercle de couleur avec la première lettre du nom en majuscule. La couleur est celle du tag, ou un gris neutre sans tag.

## Modèle de données Supabase

Deux tables suffisent, `tags` et `subscriptions`, en plus de la table `auth.users` gérée par Supabase Auth.

### Table `tags`

| Colonne | Type | Contraintes |
| --- | --- | --- |
| id | uuid | Clé primaire, `gen_random_uuid()` |
| user\_id | uuid | Référence `auth.users(id)`, suppression en cascade, `auth.uid()` par défaut |
| name | text | Non nul, 1 à 30 caractères |
| color | text | Non nul, une des 8 couleurs de la palette (code hex) |
| created\_at | timestamptz | `now()` par défaut |

Un même utilisateur ne peut pas avoir deux tags du même nom : contrainte unique sur `(user_id, name)`.

### Table `subscriptions`

| Colonne | Type | Contraintes |
| --- | --- | --- |
| id | uuid | Clé primaire, `gen_random_uuid()` |
| user\_id | uuid | Référence `auth.users(id)`, suppression en cascade, `auth.uid()` par défaut |
| name | text | Non nul, 1 à 50 caractères |
| price | numeric(10,2) | Non nul, supérieur à 0 |
| billing\_cycle | text | Non nul, `'monthly'` ou `'yearly'` |
| start\_date | date | Non nul, date du premier prélèvement |
| tag\_id | uuid | Facultatif, référence `tags(id)`, mis à nul si le tag est supprimé |
| website | text | Facultatif, domaine seul (ex. `netflix.com`) |
| is\_paused | boolean | Non nul, `false` par défaut |
| created\_at | timestamptz | `now()` par défaut |
| updated\_at | timestamptz | `now()` par défaut, mis à jour à chaque modification |

### Sécurité (Row Level Security)

- RLS activée sur les deux tables.
- Une politique par table pour la lecture, l'ajout, la modification et la suppression : une ligne n'est accessible que si `user_id = auth.uid()`.
- Un utilisateur ne voit donc jamais les abonnements ni les tags d'un autre.

## Écrans et navigation

La V1 compte huit écrans ; une barre d'onglets en bas relie l'Accueil et le Profil.

&#91;embedded content: navigation V1 · 7 écrans\]

Les flèches doubles indiquent un retour à l'écran précédent. Le formulaire sert à la fois à l'ajout et à la modification ; « Gestion du tag » et « Confirmation » s'ouvrent par-dessus l'écran courant.

| Écran | Contenu |
| --- | --- |
| Connexion | E-mail, mot de passe, lien vers l'inscription |
| Inscription | Prénom, nom, e-mail, mot de passe, confirmation du mot de passe |
| Accueil (onglet) | Total mensuel, rangée de tags, liste triée, bouton +, barre d'onglets |
| Profil (onglet) | Identité, informations modifiables, choix du thème, déconnexion, barre d'onglets |
| Détail | Informations de l'abonnement et ses actions |
| Formulaire | Champs de F2, en ajout ou prérempli en modification |
| Gestion du tag | Créer, renommer, changer la couleur, supprimer |
| Confirmation | « Supprimer cet abonnement ? » avec Annuler et Supprimer |

### Profil et préférences

- Le prénom et le nom sont stockés dans les métadonnées du compte Supabase (`user_metadata.first_name` et `user_metadata.last_name`), écrites à l'inscription et modifiées avec `supabase.auth.updateUser`. Aucune table supplémentaire n'est nécessaire.
- Le thème choisi est gardé sur le téléphone avec AsyncStorage, pas en base.

## Stack technique

Le projet part sur Expo, la façon la plus simple de lancer une app React Native et de la tester sur un vrai téléphone avec Expo Go.

| Besoin | Choix |
| --- | --- |
| Framework | React Native avec Expo, en TypeScript |
| Navigation | Expo Router (navigation par fichiers) |
| Base de données et comptes | Supabase, avec la bibliothèque `@supabase/supabase-js` |
| Session persistante | `@react-native-async-storage/async-storage`, branché sur le client Supabase |
| Calcul des dates | `date-fns`, avec la locale française |
| Sélecteur de date | `@react-native-community/datetimepicker` |
| Apparence | Couleurs, typographie et composants du design system Orbit, en thème clair et sombre |
| Plateformes | iOS et Android |

Les clés Supabase (URL du projet et clé publique `anon`) sont placées dans un fichier `.env`, jamais dans le code versionné.

## Hors périmètre V1 et évolutions

Ces éléments, dont plusieurs figurent déjà dans les maquettes, sont repoussés aux versions suivantes.

- Écran Statistiques : répartition par tag et calendrier du mois.
- Budget mensuel et part du budget dans le profil.
- Modification de l'e-mail et du mot de passe depuis le profil.
- Notifications push la veille ou quelques jours avant un prélèvement.
- Autres fréquences : hebdomadaire, trimestrielle, personnalisée.
- Plusieurs tags par abonnement.
- Plusieurs devises.
- Date de reprise programmée pour une pause.
- Annulation d'une suppression pendant quelques secondes (toast « Annuler »).
- Historique des paiements passés.
- Mode hors connexion.
- Connexion avec Google ou Apple, réinitialisation du mot de passe.
- Exemples préchargés pour essayer l'app sans saisie (bouton « Essayer avec des exemples » de l'état vide).
