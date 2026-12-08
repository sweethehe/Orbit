# Orbit — Roadmap

Découpage de l'app complète décrite dans `Orbit — Cahier des charges complet.md` (30 oct. 2026), dans l'ordre de réalisation. Les étapes 00 à 08 ont été faites sur le cahier des charges V1 ; l'étape 08b met le code au niveau du cahier complet ; les étapes 09 à 16 suivent la numérotation du tableau « Suivi » du cahier des charges. Depuis le 24 nov., les étapes 17 à 23 sont réorganisées pour couvrir la checklist du projet final (rendu au début de la séance 9). Les animations (20) passent après les fonctionnalités et avant l'audit et la recette, qui testent l'app finale.

**Règles**

- Traiter les étapes dans l'ordre. Une étape dépend des précédentes.
- Cocher une case seulement quand elle est faite et vérifiée.
- Une étape est terminée quand : toutes ses cases sont cochées, `npx tsc --noEmit`, `npx expo lint` et `npm test` passent, sa doc est écrite dans `docs/`, et un commit a été suggéré.
- Fonctionnalités natives (étapes 15 et 16) : à tester avec un build de développement (`npx expo run:ios`, `npx expo run:android`), pas dans Expo Go.

**Checklist du projet final : où chaque exigence est traitée**

| Exigence obligatoire | Étape |
| --- | --- |
| Expo SDK 56 ou plus, Expo Router, 4 écrans minimum | 00 à 14 (fait) |
| Backend (Supabase) | 02 (fait) |
| Connexion | 03 (fait) |
| Règles d'accès testées avec 2 comptes | 05, 08b (fait) ; revérifiées en 17 et 22 |
| Suppression du compte | 17 |
| 2 fonctionnalités du téléphone | 15 (notifications), 16 (Face ID / empreinte) |
| Mode sombre | 08b (fait) |
| 5 états des écrans de données (dont hors-ligne) | 06, 13 (4 états faits) ; hors-ligne en 18 |
| Accessibilité de base | 21 |
| Checklist sécurité remplie | 23 |
| Tests : 3 unitaires, 2 de composant, 1 de bout en bout | unitaires faits ; composant et bout en bout en 19 |
| Dépôt GitHub | fait ; vérifié en 22 |
| Build compilé et installable | 22 |
| README : installation, architecture, choix techniques | 23 |
| Doc IA | 23 |
| (hors checklist) Présentation, splash animé, animations | 20 |

À rendre (étape 23) : lien du dépôt sans clé secrète, build testé sur un autre téléphone, compte de démo avec des données et backend actif, vidéo de secours de 2 minutes, diapos de la revue technique (5 au maximum). Soutenance de 10 minutes : 5 min de démo sur un vrai téléphone, 3 min de revue technique (architecture, données, règles d'accès), 2 min de questions.

---

> **Étapes 00 à 08 : faites sur le cahier des charges V1.** Certains choix y ont été remplacés par le cahier complet : vouvoiement de Connexion et Inscription (→ tutoiement), thème clair seul (→ clair et sombre), anneau d'une seule couleur (→ découpé par tag), onglet Statistiques inactif (→ actif à l'étape 13), palette de tags en codes hexadécimaux (→ identifiants). Ces reprises sont dans l'étape 08b.

## 00 — Mise en place

Partir d'un projet Expo propre, avec la stack V1 installée.
Doc : `docs/00-mise-en-place.md`

- [x] Retirer les éléments du template : onglets (`app-tabs*`), `explore.tsx`, composants de démo, hooks de thème sombre
- [x] Passer `userInterfaceStyle` à `"light"` dans `app.json`
- [x] Installer avec `npx expo install` : `@supabase/supabase-js`, `@react-native-async-storage/async-storage`, `date-fns`, `@react-native-community/datetimepicker`
- [x] Organiser `src/` : `app/` (routes), `components/`, `lib/`, `hooks/`, `constants/`, `types/` (convention fixée dans `docs/00-mise-en-place.md`, chaque dossier est créé quand il reçoit son premier fichier)
- [x] Créer `.env.example` (URL Supabase, clé `anon`) et vérifier que `.env` est dans `.gitignore`

Terminé quand : l'app vide démarre sur iOS et Android via Expo Go.

## 01 — Design system

Rendre les tokens et composants de base des maquettes disponibles.
Doc : `docs/01-design-system.md`

- [x] Tokens dans `src/constants/theme.ts` : couleurs, palette des 8 couleurs de tag, typographie, espacements, rayons, ombres
- [x] Charger les polices Space Grotesk et Plus Jakarta Sans
- [x] Composant `Text` avec les variantes typographiques (`AppText`)
- [x] Composant `Button` : primaire (lime), secondaire, danger, état désactivé
- [x] Composant `TextField` : libellé, message d'erreur sous le champ
- [x] Composant `Screen` : fond, safe areas

Terminé quand : un écran de test affiche chaque composant conforme aux maquettes.

## 02 — Supabase

Base de données, sécurité et client prêts.
Doc : `docs/02-supabase.md`

- [x] Script SQL versionné `orbit/supabase/schema.sql`
- [x] Table `tags` : colonnes et contraintes du cahier des charges, unique `(user_id, name)`, couleur limitée à la palette
- [x] Table `subscriptions` : colonnes et contraintes, `tag_id` en `on delete set null`, `billing_cycle` limité à `monthly` / `yearly`
- [x] Trigger de mise à jour de `updated_at`
- [x] RLS activée sur les deux tables, une politique par opération (select, insert, update, delete) sur `user_id = auth.uid()`
- [x] Client `src/lib/supabase.ts` avec session stockée dans AsyncStorage
- [x] Types TypeScript des deux tables dans `src/types/`

Terminé quand : le script s'exécute sans erreur sur le projet Supabase et le client se connecte depuis l'app.

## 03 — F1 Compte

Inscription, connexion et session persistante.
Doc : `docs/03-auth.md`

- [x] Écran Connexion : e-mail, mot de passe, lien vers l'inscription
- [x] Écran Inscription : e-mail, mot de passe, confirmation du mot de passe
- [x] Validations des champs, messages sous les champs (vérifié : champs vides à la connexion)
- [x] Traduction des erreurs Supabase en français (codée ; affichage vérifié à l'étape 07)
- [x] Contexte de session (état de connexion, écoute des changements)
- [x] Routes protégées : redirection vers Connexion sans session, vers Accueil avec session
- [x] Session conservée entre deux ouvertures de l'app
- [x] Fonction de déconnexion (le bouton est dans l'écran Profil, étape 07)

Terminé quand : on peut créer un compte, fermer l'app, la rouvrir et être toujours connecté.

## 04 — Logique métier

Toutes les règles de calcul, en fonctions pures, sans dépendance à l'UI.
Doc : `docs/04-logique-metier.md`

- [x] `src/lib/billing.ts` : prochaine échéance (mensuel / annuel, dernier jour du mois, recalcul depuis le jour d'origine)
- [x] Rappel relatif : « Aujourd'hui », « Demain », « Dans X jours », sinon date seule (« 12 nov. »)
- [x] Total mensuel : actifs uniquement, annuels ÷ 12, arrondi au centime
- [x] Coût annuel
- [x] Tri : actifs par échéance puis nom, en pause à la fin par nom
- [x] Formatage : euros au format français, dates en locale `fr` et fuseau du téléphone
- [x] `src/lib/validation.ts` : nom (1–50), prix (> 0, 2 décimales, virgule ou point), domaine (retrait de `https://` et `www.`), nom de tag (1–30)
- [x] Tests unitaires de ces fonctions (`jest-expo`, validé le 29/10 ; 45 tests dans `orbit/__tests__/`)

Terminé quand : chaque règle du cahier des charges est couverte, y compris le 31 janvier et le prélèvement du jour.

## 05 — Accès aux données

Lire et écrire tags et abonnements depuis l'app.
Doc : `docs/05-donnees.md`

- [x] Fonctions CRUD pour `tags`
- [x] Fonctions CRUD pour `subscriptions`, dont la bascule pause / reprise
- [x] Hooks de chargement et de rafraîchissement après chaque modification (codé ; premier usage réel à l'étape 06)
- [x] Gestion des états chargement et erreur (exposés par le hook ; affichés à l'étape 06)
- [x] RLS vérifiée avec deux comptes de test : 20 vérifications conformes (29/10)

Terminé quand : les données d'un utilisateur se chargent, et un autre utilisateur ne les voit pas.

## 06 — F3 Accueil

L'écran principal.
Doc : `docs/06-accueil.md`

- [x] Total mensuel en haut de l'écran (vérifié : « 0,00 € »)
- [x] Liste triée des abonnements
- [x] Ligne d'abonnement : icône, nom, rappel relatif, date, montant, unité (« / mois » ou « / an »)
- [x] Abonnement en pause : grisé (fond enfoncé, texte gris, icône à 45 %), badge « En pause »
- [x] Icône : favicon depuis le domaine, sinon cercle avec la première lettre (couleur du tag, ou gris sans tag), y compris si l'image ne charge pas
- [x] État vide conforme à la maquette : illustration, « Rien en orbite pour l'instant », message, bouton « Ajouter un abonnement » (inactif jusqu'à l'étape 08)
- [x] Bouton « + » (inactif jusqu'à l'étape 08)
- [x] Date du jour, anneau « abos », « soit X par an », ligne « cette semaine » (maquette)
- [x] Barre du bas de la maquette : Abonnements, Statistiques (inactif, hors V1), Profil (choix du 29/10, écart avec le cahier des charges qui ne prévoit pas de barre d'onglets)

Terminé quand : l'accueil affiche les données réelles, triées, avec le bon total.

## 07 — Profil

Écran minimal avec les infos du compte et la déconnexion.
Doc : `docs/07-profil.md`

- [x] Écran Profil ouvert depuis l'onglet Profil de la barre du bas
- [x] Infos de l'utilisateur connecté : e-mail, date de création du compte
- [x] Bouton de déconnexion sous ces infos, retour à l'écran Connexion
- [x] Une fois déconnectée, vérifier les erreurs de l'étape 03 (vérifié le 29/10) : mauvais mot de passe (« E-mail ou mot de passe incorrect. »), inscription avec un e-mail déjà utilisé (« Un compte existe déjà avec cet e-mail. »), mots de passe différents à l'inscription

> Écart avec le cahier des charges : celui-ci ne prévoit pas d'écran Profil en V1 et place la déconnexion sur l'accueil. Ce Profil ne contient que l'e-mail, la date de création et la déconnexion. Nom, budget et thème restent hors V1.

Terminé quand : on se déconnecte depuis le Profil et on revient sur Connexion.

## 08 — F2 Formulaire de création

Ajouter un abonnement.
Doc : `docs/08-formulaire.md`

- [x] Brancher le bouton « + » de l'accueil et le bouton « Ajouter un abonnement » de l'état vide sur le formulaire
- [x] Champ nom du service
- [x] Champ prix (clavier décimal, virgule ou point)
- [x] Choix de fréquence, mensuelle par défaut
- [x] Sélecteur de date du premier prélèvement, aujourd'hui par défaut
- [x] Choix d'un tag existant (facultatif) : pastilles « Aucun » + tags
- [x] Champ site du service (facultatif), nettoyé avant enregistrement
- [x] Erreur affichée sous chaque champ invalide
- [x] Bouton « Ajouter » sans effet tant qu'un champ obligatoire est invalide
- [x] Enregistrement puis retour à l'accueil mis à jour

Terminé quand : un abonnement créé apparaît au bon endroit dans la liste. (Vérifié le 29/10.)

## 08b — Socle du cahier des charges complet

Mettre le code et la base au niveau du nouveau cahier des charges avant d'ajouter des écrans. À faire en premier : avec le nouveau `theme.ts`, l'app ne compile plus.
Doc : `docs/08b-socle.md`

**Thème clair et sombre**

- [x] `ThemeProvider` + hook `useTheme()` (attendus par `theme.ts`) : préférence Auto (par défaut, suit le téléphone), Clair ou Sombre, gardée dans AsyncStorage
- [x] Migrer tous les écrans et composants vers le nouveau `theme.ts` (`palettes`, `space`, `radius`, `size`, `type`, `fonts`, `shadow`, `hitSlop`) ; aucun code hexadécimal ailleurs
- [x] `app.json` : `userInterfaceStyle: "automatic"` ; barre d'état adaptée au thème
- [x] Vérifier chaque écran existant en clair et en sombre (Connexion, Inscription, Accueil, Formulaire, Profil, 3 nov.)

**Base de données** (`orbit/supabase/migration-01.sql`)

- [x] Couleurs de tag : la contrainte passe des codes hexadécimaux aux 8 identifiants de `tagColors` (`indigo` … `ocean`) ; conversion des tags existants
- [x] `subscriptions` : `is_trial` (booléen, faux par défaut), `manage_url` (facultatif, commence par `https://`), `paused_at` (date et heure de mise en pause)
- [x] `src/types/database.ts` et `seed-demo.sql` mis à jour
- [x] RLS revérifiée avec le script à deux comptes (22 vérifications conformes, 3 nov.)

**F1 — Compte**

- [x] Tutoiement sur Connexion et Inscription (messages et tests)
- [x] Inscription titrée « Créer un compte » : prénom et nom, enregistrés dans `user_metadata` (`first_name`, `last_name`)
- [x] Erreurs sous le champ concerné

**F2 — Formulaire**

- [x] Case « Essai gratuit » : cochée, le champ de date devient « Fin de l'essai »
- [x] Champ « Lien de gestion » (facultatif, `https://…`) et sa validation
- [x] Le formulaire ne se cache jamais derrière le clavier (vérifié sur iPhone, puis sur l'émulateur Android Medium_Phone le 16 nov. après passage à `behavior="padding"` ; Connexion et Inscription corrigées aussi)

**F3 — Accueil**

- [x] Règle « Rappel affiché » complète : gris au-delà de 7 jours, normal de 4 à 7, orange de 2 à 3, badges rouges « Demain » / « Aujourd'hui » (orange à 2–3 jours couvert par les tests, pas encore vu à l'écran)
- [x] Essai gratuit : badge « Essai », « X jours d'essai restants », badges « Fin demain » / « Fin aujourd'hui » ; coût 0 tant que l'essai court (exclu du total)
- [x] Abonnements en pause regroupés sous « Abonnements en pause (N) »
- [x] Anneau du nombre d'abonnements en `react-native-svg`, découpé par tag
- [x] Tirer la liste vers le bas pour recharger
- [x] États de la liste : 4 lignes squelettes au chargement ; erreur « Impossible de charger tes abonnements. » + « Réessayer » (codés ; trop brefs ou rares pour être vus, revérifiés à l'étape 21)
- [x] Ligne lisible d'une traite par VoiceOver (« Netflix, 13,49 € par mois, prélevé demain ») (phrase couverte par les tests ; écoute VoiceOver à l'étape 21)

**Navigation** (avancée depuis l'étape 13, le 3 nov.)

- [x] Vrai groupe d'onglets Expo Router (`expo-router/js-tabs`) : Abonnements, Statistiques, Profil, avec la barre de la maquette ; la barre reste visible sur les trois onglets
- [x] Onglet Statistiques : titre et état vide de F8 (contenu à l'étape 13)
- [x] Onglet Profil titré « Compte et paramètres » (contenu complet à l'étape 14)

**Règles de calcul**

- [x] Tests : rappel coloré, essai gratuit (coût, rappel, fin d'essai), lien de gestion

Terminé quand : l'app compile, s'affiche en clair et en sombre conforme à la maquette, et un essai gratuit s'ajoute et s'affiche correctement.

## 09 — F4 Filtrer et rechercher

Doc : `docs/09-filtre-recherche.md`

- [x] Rangée des tags défilable, précédée de « Tous », affichée seulement à partir du premier tag
- [x] Toucher un tag filtre la liste ; « Tous » retire le filtre ; tag actif mis en avant
- [x] Total, carte et anneau inchangés par le filtre
- [x] Tag sans abonnement : « Aucun abonnement dans Streaming », « Tu n'as encore rangé aucun abonnement dans ce tag. », bouton « Voir tous »
- [x] Champ « Rechercher un abonnement » au-dessus de la liste : filtre par nom pendant la frappe, sans tenir compte des majuscules ni des accents, combiné avec le tag
- [x] Croix pour vider le champ ; aucun résultat : « Aucun abonnement pour “ disn ” » + « Effacer la recherche »
- [x] Tests : recherche (accents, majuscules, combinaison avec le tag, ordre conservé)

Terminé quand : filtre et recherche se combinent, et les deux états « aucun résultat » s'affichent.

## 10 — F5 Gérer les tags

Doc : `docs/10-tags.md`

- [x] Feuille « Nouveau tag » / « Modifier le tag » : nom (30 caractères, unique), 8 couleurs de la palette
- [x] « + Nouveau tag » dans le formulaire d'abonnement ; le tag créé est sélectionné
- [x] Appui long sur un tag de l'accueil : renommer, changer la couleur, supprimer
- [x] Suppression : confirmation indiquant le nombre d'abonnements concernés ; ils passent « sans tag »
- [x] Erreur « nom déjà utilisé » (aussi sans tenir compte des majuscules ni des accents, comme la maquette)
- [x] Maquette du 16 nov. : aperçu du tag en encadré pointillé « Aperçu · Ton tag dans l'app », avec la puce et une ligne d'abonnement d'exemple (nom et prix du formulaire, sinon « Ton abonnement » et 9,99 €)
- [x] Maquette du 16 nov. : en sombre, `surfaceRaised` à `#1d1e27` et contour `cardBorder` (`#2c2e38`) sur les lignes et les cartes ; à vérifier sur chaque écran en sombre

Terminé quand : créer, modifier et supprimer un tag se répercute sur l'accueil et le formulaire.

## 11 — F6 Détail d'un abonnement

Doc : `docs/11-detail.md`

- [x] Toucher une ligne de l'accueil ouvre le détail (titre : nom du service, bouton retour ; barre d'onglets masquée)
- [x] En-tête : icône, nom, tag et fréquence, montant et unité, bouton « Modifier »
- [x] Bandeau « En pause — exclu du total jusqu'à sa reprise. »
- [x] Prochain prélèvement en toutes lettres et compte à rebours « J-X » (« Aujourd'hui » à 0)
- [x] Coût annuel ; part du budget (sans budget : « Aucun budget défini », choix du 16 nov.)
- [x] Les 3 prochaines échéances avec leur montant
- [x] Ligne « Rappels » (« Désactivés » tant que l'étape 15 n'est pas faite)
- [x] Essai : bandeau « Essai gratuit · 5 jours restants », « Devient payant le 12 novembre · 13,49 € / mois » et barre d'avancement (texte de la maquette du 16 nov.)
- [x] « Gérer ou résilier » si un lien de gestion existe (`expo-web-browser`)
- [x] Boutons « Mettre en pause » / « Reprendre » et « Supprimer » (branchés à l'étape 12)
- [x] Tests : 3 prochaines échéances, compte à rebours, part du budget

Terminé quand : le détail affiche les bonnes valeurs pour un mensuel, un annuel, une pause et un essai.

## 12 — F7 Modifier, mettre en pause, reprendre, supprimer

Doc : `docs/12-actions.md`

- [x] Composant toast : monte depuis le bas, 5 secondes avec barre de progression, bouton d'action, annoncé par VoiceOver et TalkBack ; un nouveau toast remplace le précédent
- [x] Textes des toasts du cahier des charges (ajout, modification, pause, reprise, suppression, erreur), abonnement et essai gratuit ; toast d'ajout de F2 avec « Annuler »
- [x] Modifier : formulaire prérempli, titré « Modifier l'abonnement »
- [x] Pause : `paused_at` rempli, exclu du total, des statistiques et des rappels ; reprise : `paused_at` vidé, calendrier d'origine
- [x] Un essai ne se met pas en pause (le détail propose « Gérer ou résilier »)
- [x] Suppression avec double confirmation : fenêtre « Supprimer Netflix ? », puis retour à l'accueil et toast « Annuler » qui recrée l'abonnement à l'identique (choix du 16 nov.)
- [x] Gestes sur une ligne (`ReanimatedSwipeable`) : à gauche « Supprimer » (le toucher ou glisser jusqu'au bout ouvre la confirmation), à droite « Pause » / « Reprendre » (désactivé sur un essai) ; une seule ligne ouverte à la fois
- [x] Équivalents sans geste : `accessibilityActions` « Supprimer », « Mettre en pause »
- [x] Aide au geste : au premier abonnement ajouté, la ligne glisse légèrement puis revient, une seule fois (codée ; non vue, le compte de test a déjà des abonnements)
- [x] Ligne « Tu économises X € par mois grâce à tes pauses » sous la carte du total
- [x] Erreur pendant une action : écran inchangé, toast « Ça n'a pas marché, réessaie. » + « Réessayer »
- [x] Tests : économies par mois

Terminé quand : chaque action se reflète sur l'accueil et le détail, et « Annuler » rétablit l'état précédent.

## 13 — F8 Statistiques

Doc : `docs/13-statistiques.md`

- [x] Vrai groupe d'onglets Expo Router (Abonnements, Statistiques, Profil) : fait à l'étape 08b
- [x] Choix Mois / Année qui bascule tous les montants
- [x] Anneau de répartition par tag (`react-native-svg`) avec pourcentages ; « Sans tag »
- [x] Calendrier du mois en cours, un point de la couleur du tag par jour de prélèvement
- [x] « Le plus cher »
- [x] Carte « Tes économies » : par mois et depuis le début (masquée sans pause)
- [x] États : chargement, contenu, vide (« Pas encore de statistiques » + « Ajouter un abonnement »), erreur
- [x] Tests : répartition, le plus cher, économies depuis le début

Terminé quand : les statistiques correspondent aux données d'exemple, en Mois et en Année.

## 14 — F9 Profil complet et F10 Exemples

Doc : `docs/14-profil.md`

- [x] Onglet Profil titré « Compte et paramètres » (fait à l'étape 08b)
- [x] En-tête : initiales, prénom et nom, e-mail, nombre d'abonnements, part du budget, « membre depuis oct. 2026 »
- [x] Apparence : Auto / Clair / Sombre, appliquée tout de suite
- [x] Informations : prénom et nom modifiables, e-mail en lecture seule, budget mensuel facultatif (`updateUser`)
- [x] Blocs Rappels et Sécurité affichés, grisés (branchés aux étapes 15 et 16)
- [x] Données : « Charger les exemples », « Vider la liste » (confirmation, puis toast « Annuler »), « Revoir la présentation » (affiché, branché à l'étape 20)
- [x] Bas de page : « Se déconnecter », « Orbit 1.0.0 »
- [x] Budget sur l'accueil : barre qui se remplit, « 68 % de ton budget de 150 € », orange et « 12,00 € au-dessus de ton budget » au-delà de 100 % ; sinon lien « Définir un budget »
- [x] Budget dans le formulaire : « Ton total passera à … » en orange au-dessus du budget
- [x] Part du budget dans le détail ; sans budget, la carte « Aucun budget défini » mène au profil, où se trouve le champ budget
- [x] Bouton « Essayer avec des exemples » dans l'état vide ; les 7 exemples et leurs tags, datés à partir du jour même
- [x] Tests : part du budget, alerte, barre plafonnée

Terminé quand : modifier le nom, le budget et le thème se répercute partout, et les exemples se chargent et se vident.

## 15 — N1 Notifications de rappel

Doc : `docs/15-notifications.md`

- [x] Installer `expo-notifications` ; canal Android « Rappels de prélèvement » ; build de développement
- [x] Feuille « Ne rate plus aucun prélèvement » avant la fenêtre système ; « Plus tard » reproposé une fois après le premier ajout, puis 7 jours après ; permission refusée : « Ouvrir les réglages »
- [x] Profil : interrupteur et trois moments (3 jours avant et la veille cochés par défaut, le jour même en option)
- [x] Programmation : prochaine échéance de chaque abonnement actif, à 9 h, rappels passés sautés, une seule notification par jour regroupant plusieurs prélèvements, limite iOS de 64, rien pour les pauses ; textes du cahier des charges (abonnement et fin d'essai)
- [x] Reprogrammation à chaque ouverture et après chaque ajout, modification, pause ou suppression
- [x] Toucher une notification ouvre le détail (ou l'accueil si elle en regroupe plusieurs)
- [x] Ligne « Rappels » du détail branchée
- [x] Tests : calcul des dates et regroupement des notifications

Terminé quand : une notification de test arrive à l'heure prévue sur iPhone et sur Android.

Vérifié le 26 nov. sur iPhone 13 et sur le simulateur iOS : la feuille, « Plus tard » sans fenêtre système, l'activation dans le profil, la ligne « Rappels », la notification de 9 h 00, la fiche ouverte en touchant la notification. Vérifié le 27 nov. sur iPhone 13, simulateur iPhone 18 Pro (iOS 27) et émulateur Android Medium_Phone (API 37) : refus (dans les Réglages et dans la fenêtre système) et « Ouvrir les réglages » (bonne page sur l'iPhone, accueil des Réglages sur le simulateur, voir `docs/17b-corrections-appareil.md`), notification groupée qui ouvre l'accueil, reprogrammation après une reprise et après une suppression, canal Android « Rappels de prélèvement ». La règle des 7 jours après « Plus tard » est couverte par les tests. Étape validée sur iPhone et sur Android.

## 16 — N2 Verrouillage Face ID / empreinte

Doc : `docs/16-verrouillage.md`

- [x] Installer `expo-local-authentication` ; `NSFaceIDUsageDescription` et `USE_BIOMETRIC` dans `app.json`
- [x] Feuille « Garde tes abonnements pour toi » avant la première activation
- [x] Profil : « Verrouiller avec Face ID » / « … avec l'empreinte », désactivé par défaut ; l'activer demande une authentification réussie
- [x] Sans biométrie : interrupteur inactif et « Configure Face ID ou une empreinte dans les réglages du téléphone. »
- [x] Écran « Orbit est verrouillé » + « Déverrouiller », au lancement et après plus de 30 secondes en arrière-plan ; code du téléphone en secours
- [x] Préférence gardée sur le téléphone, réinitialisée à la déconnexion

Terminé quand : l'app se verrouille et se déverrouille sur un vrai téléphone.

Vérifié sur iPhone 13, puis le 27 nov. sur l'émulateur Android Medium_Phone (API 37) avec l'empreinte simulée : activation, verrouillage au lancement, annulation, code de secours, règle des 30 s, déconnexion. Texte « sans biométrie » adapté à Android à l'étape 17b.

## 17 — Suppression du compte

Exigence de la checklist du projet final, absente du cahier des charges.
Doc : `docs/17-suppression-compte.md`

- [x] Lire la documentation Supabase sur la suppression d'un utilisateur : elle demande des droits que la clé publique n'a pas, donc un traitement côté serveur (Edge Function avec la clé secrète gardée en secret de la fonction, ou fonction SQL) ; choisir et noter pourquoi
- [x] Côté serveur : ne supprimer que le compte de la personne connectée (identifiant lu dans son jeton, jamais envoyé par l'app)
- [x] Abonnements et tags supprimés avec le compte (`on delete cascade`, déjà en place) ; vérifier qu'il ne reste aucune ligne
- [x] Profil : bouton « Supprimer mon compte » en bas de page, fenêtre de confirmation qui dit que c'est définitif (libellés à faire valider, ils ne sont pas dans le cahier des charges ni la maquette)
- [x] Après suppression : déconnexion, préférences locales effacées, retour à Connexion ; en cas d'échec, toast d'erreur et rien n'est supprimé
- [x] Test à deux comptes : A ne peut pas supprimer B
- [x] Le script SQL ou le code de la fonction est versionné dans `orbit/supabase/`

Terminé quand : un compte de test se supprime depuis le Profil, ses données disparaissent de la base, et l'app revient sur Connexion.

Le 26 nov. : choix d'une Edge Function (`delete-account`, `withSupabase({ auth: 'user' })` et `auth.admin.deleteUser`), libellés validés et ajoutés au cahier des charges (F9), code de l'app écrit, `tsc`, lint et 138 tests passent. Fonction déployée (`401` sans jeton) ; test à deux comptes réussi, 7 vérifications sur 7. Manipulations réussies sur le simulateur iPhone (Expo Go) : échec sans réseau, « Annuler », suppression et retour sur Connexion, thème remis sur Auto. Requête de contrôle dans le SQL Editor : 0 compte de test, 0 tag et 0 abonnement orphelins. Le 27 nov. : manipulations refaites avec un compte jetable sur l'iPhone 13 et sur l'émulateur Android (build de développement) : échec en mode avion, « Annuler », suppression et retour sur Connexion, reconnexion impossible, compte de démo intact.

## 17b — Corrections après les tests sur appareil

Retours des tests du 27 nov. sur l'iPhone 13, le simulateur iOS 27 et l'émulateur Android.
Doc : `docs/17b-corrections-appareil.md`

- [x] Android : liseré rouge et vert des panneaux de glissement autour des lignes fermées de l'accueil (panneaux masqués tant que la ligne ne s'écarte pas)
- [ ] Revérifier sur l'émulateur Android : plus de liseré, en clair et en sombre ; glissement à gauche et à droite inchangé
- [x] Android, Sécurité sans biométrie : « Configure une empreinte dans les réglages du téléphone. » (texte validé, cahier des charges mis à jour)
- [ ] Revérifier sur l'émulateur Android sans empreinte enregistrée
- [x] Simulateur iOS 27 : « Ouvrir les réglages » ouvre l'accueil des Réglages. Code conforme à la documentation (`Linking.openSettings()`), bonne page sur l'iPhone : pas de correction
- [x] `app.json` : `android.package` et autorisations d'empreinte ajoutés par `npx expo run:android`, vérifiés
- [x] `.gitignore` à la racine du dépôt : dossier `.idea/` d'Android Studio

## 18 — État hors-ligne

Exigence de la checklist (« 5 états des écrans de données »). Écart avec le cahier des charges, qui prévoit pour « Hors connexion » un simple message d'erreur et « Réessayer » : la checklist demande un état hors-ligne distinct. La synchronisation hors-ligne reste hors périmètre (bonus de la checklist, non retenu).
Doc : `docs/18-hors-ligne.md`

- [x] Choisir le module de détection du réseau dans la documentation Expo et le faire valider avant de l'installer (dépendance hors stack)
- [x] Accueil, Statistiques et Détail : sans réseau, un état « pas de connexion » distinct de l'erreur serveur, avec « Réessayer » (libellés à faire valider)
- [x] Retour du réseau : rechargement automatique ou au toucher de « Réessayer »
- [x] Action tentée sans réseau (ajout, pause, suppression) : écran inchangé, toast d'erreur
- [x] Vérifié en mode avion sur iPhone et sur Android

Terminé quand : en mode avion, chaque écran de données affiche l'état hors-ligne, et tout revient quand le réseau revient.

Le 27 nov. : `expo-network` choisi et validé (comparé à NetInfo), textes validés et ajoutés au cahier des charges. Code écrit : décision dans la fonction pure `loadView` (`src/lib/network.ts`), données gardées sous un bandeau quand le réseau coupe, rechargement au retour du réseau, toast « Pas de connexion » pour les actions, formulaire gardé en cas d'échec. Lecture du code de `@supabase/auth-js` : une coupure ne déconnecte pas ; l'ouverture sans réseau avec un jeton expiré affiche maintenant « Pas de connexion » au lieu de Connexion. `tsc`, lint et 149 tests passent (11 nouveaux) ; l'app démarre dans Expo Go sur le simulateur. Le 30 nov., simulateur iOS (build de développement) : tests 1 à 5 réussis ; au retour du réseau, l'écouteur d'`expo-network` ne signalait rien (tests 6 et 7). Corrigé : hors-ligne, l'app redemande l'état du réseau toutes les 3 secondes. Tests 6 et 7 alors réussis, mais avec l'erreur serveur affichée une seconde au retour du réseau : deux vérifications du réseau se contredisaient ; les chargements ne vérifient plus le réseau eux-mêmes. Test 6 réussi ensuite sur le simulateur, sans l'erreur. Émulateur Android : tests 1 à 6 réussis ; test 7 impossible en build de développement (Metro injoignable en mode avion). Le build Release Android échouait (`window is not defined`) à cause de `web.output: "server"` dans `app.json`, retiré ; il est maintenant installé. Test 7 (build Release) et TalkBack réussis sur l'émulateur. iPhone 13 (build Release) : les 8 tests réussis, VoiceOver compris. Étape validée sur iPhone, Android et simulateur iOS.

## 19 — Tests de composant et de bout en bout

Exigence de la checklist : 3 tests unitaires (faits), 2 tests de composant, 1 test de bout en bout.
Doc : `docs/19-tests.md`

- [x] Installer React Native Testing Library en `devDependencies`, d'après sa documentation et celle de `jest-expo`
- [x] Test de composant 1 : `TextField` affiche le message d'erreur reçu sous le champ
- [x] Test de composant 2 : `LoadFailure` affiche « Pas de connexion » sans réseau (l'erreur serveur sinon), et « Réessayer » relance le chargement (choisi à la place du formulaire, trop lié à Supabase)
- [x] Installer Maestro (outil en ligne de commande, hors `package.json`) d'après sa documentation
- [x] Test de bout en bout `orbit/.maestro/ajout-abonnement.yaml` : ouvrir l'app, se connecter avec un compte de test dédié (identifiants passés au lancement), ajouter un abonnement, le voir dans la liste, le supprimer ; passé sur le simulateur iOS et l'émulateur Android
- [x] Commandes pour lancer chaque sorte de test notées dans la doc et le README

Terminé quand : `npm test` passe avec les tests de composant, et le scénario Maestro passe sur un simulateur ou un émulateur.

Le 30 nov. : `@testing-library/react-native` 14.1 et `test-renderer` 1.3 (la ligne de React 19.3) installés. Composants validés : `TextField` et `LoadFailure`. 4 cas de test ; celui de l’erreur de `TextField` échoue bien quand on casse le composant exprès ; `tsc`, lint et 153 tests passent. Scénario Maestro écrit, avec cinq `testID` (champs de connexion et du formulaire, bouton de `ConfirmDialog`) ; compte de test dédié validé à la place du compte de démo. Premier essai sur le simulateur iOS : connexion réussie, puis « Element not found » sur le champ Nom du service, touché pendant l’animation de la modale ; attentes ajoutées avant le formulaire et avant « Supprimer ». Scénario réussi ensuite sur le simulateur iOS. Émulateur Android : échec sur `sign-in-email`, l'app installée étant le build Release de l'étape 18, sans les `testID` ; build de développement réinstallé ; nouvel échec, cette fois sur « Profil » : Expo Go, ouvert en arrière-plan, a pris le premier plan pendant la relance et trompé la première attente. Condition de déconnexion rendue positive (« Profil » visible) ; Expo Go à fermer avant le test. Android réussi en entier. iOS : la fenêtre système « Enregistrer le mot de passe ? » recouvrait le formulaire ; le scénario la ferme avec « Plus tard », en cherchant son titre avec `.*` (espace insécable avant « ? »). iOS réussi en entier ensuite. Scénario passé sur l'émulateur Android et le simulateur iOS.

## 20 — F11 Présentation, F12 Lancement et animations

Doc : `docs/20-presentation-animations.md`

Non exigée par la checklist, mais l'app doit être soignée et animée pour la soutenance. Placée avant l'audit et la recette, pour que ceux-ci testent l'app finale, animations comprises, et que la démo et la vidéo les montrent.

- [x] Présentation : 5 écrans à faire glisser, points, « Suivant », « Passer », « C'est parti » ; écrans 4 et 5 = feuilles d'autorisation ; écran 5 sauté sans biométrie
- [x] Vue une fois par téléphone ; « Revoir la présentation » dans le profil
- [x] Splash natif clair et sombre (`app.json`), puis splash animé : logo et planète en SVG, anneau 4 s par tour, satellite du logo en ellipse (1,6 s), sortie en fondu à 3,4 s (ou dès que l'app est prête si c'est plus tard), 8 s au plus
- [ ] Catalogue d'animations, partie vue en démo : liste en cascade, ajout / suppression / pause d'une ligne, toast, barre de budget, onglets, présentation (parallaxe, point actif, cascade de l'écran 1) — code fait ; à vérifier au toucher dans le simulateur (doc 20, partie 8.2)
- [ ] Catalogue d'animations, le reste : total et montants Mois / Année qui défilent, anneaux qui se dessinent, fond du tag actif qui glisse, feuilles en ressort, badges qui rebondissent, état vide, fenêtres de confirmation en fondu et zoom — code fait ; à vérifier au toucher dans le simulateur (doc 20, partie 10.11)
- [ ] Micro-animations : champ qui tremble, planète dans le bouton, bouton « + » à 45°, coche d'enregistrement — code fait ; à vérifier au toucher dans le simulateur (doc 20, partie 10.11)
- [ ] Micro-animations, le reste (œil du mot de passe, cadenas qui s'ouvre ou tremble, tirer pour recharger, reflet des squelettes, ligne surlignée, titre compact, recherche, formulaire, tag, détail, calendrier, thème, feuilles d'autorisation) — non fait, hors checklist (liste dans la doc 20, partie 9)
- [x] Animations des illustrations de la présentation (carte qui flotte, démonstration du glissement, anneau sur la puce de tag, notifications qui tombent, barre qui se remplit, ligne de scan)
- [x] Verrouillage : ligne de scan et anneau pulsé autour de la pastille (cadenas, comme la maquette), cadenas qui se ferme à l'apparition
- [ ] « Réduire les animations » respecté partout (`useReducedMotion`) : fondus au lieu des mouvements, boucles arrêtées, écran 3 en image fixe, feuilles en fondu, pas d'aide au geste — code fait ; à vérifier dans le simulateur (doc 20, partie 8.2, test 12, et partie 10.11, test 14)
- [ ] Vérifier sur vrai téléphone (iPhone et Android) : écran 5 avec Face ID et empreinte, « Réduire les animations », fluidité sur Android — à vérifier à l'étape 22
- [x] Icône de l'app (doc `docs/20b-icone.md`) : logo du splash à la place de celle du modèle Expo ; iPhone clair et sombre (`ios.icon`), Android adaptative (logo de 50 dp dans la zone de sécurité) et monochrome ; `expo.icon` et le fond Android du modèle supprimés ; vérifiée dans les fichiers natifs et l'app compilée pour le simulateur iOS
- [ ] Icône vue sur l'écran d'accueil : simulateur iOS (claire et sombre), émulateur Android, iPhone 13 — pendant la recette

Terminé quand : chaque animation du catalogue est en place et se réduit à un fondu avec l'option système.

Le 30 nov. : priorités suivies dans l'ordre (présentation, animations vues en démo, « Réduire les animations ») ; le reste est marqué « non fait, hors checklist ». Présentation dans une `Modal` (`use-onboarding.tsx`, `onboarding.tsx`), choix des écrans dans une fonction pure testée (`lib/onboarding.ts`, 6 tests) ; écrans 4 et 5 branchés sur `enable` des rappels et du verrouillage. Textes des notifications de l'écran 4 pris dans N1 plutôt que dans la maquette. Animations d'entrée et de déplacement dans `lib/animations.ts`, en fondu avec « Réduire les animations » (Reanimated, sinon, saute à la fin). `tsc`, lint et 159 tests passent. Simulateur iOS (build de développement, pas de nouveau build nécessaire) : présentation à 4 points sans Face ID, 5 avec Face ID enregistré ; écrans 1 à 5 conformes à la maquette ; deux défauts corrigés (illustration qui débordait sur l'écran voisin, ombre qui provoquait un avertissement) ; accueil animé affiché (icône pleine de l'onglet actif). Les animations qui demandent de toucher l'écran, et « Réduire les animations », restent à vérifier par moi (doc 20, partie 8.2) avant de cocher.

Le 30 nov., deuxième partie (à la demande, malgré « hors checklist ») : splash natif clair et sombre dans `app.json` (logo dessiné d'après le SVG de la maquette, 1024 × 1024), splash animé (`use-splash.tsx`, `animated-splash.tsx`) ; l'écran verrouillé, la présentation et la feuille des rappels attendent la fin du splash, et la présentation attend aussi le déverrouillage (sinon elle passait par-dessus l'écran verrouillé : trouvé et corrigé). Reste du catalogue, écran verrouillé animé, quatre micro-animations. Jest préparé pour Reanimated d'après sa doc (`jest-setup.js`, `resolver`), les tests de composant ne démarrant plus. Scénario Maestro : « Passer » si la présentation s'ouvre. Nouveau build iOS de développement fait (`expo prebuild` puis `expo run:ios`) ; Android à refaire. Simulateur iOS : splash vérifié en clair et en sombre (pas de saut du logo, sortie vers 3,4 s), accueil (anneau, rangée de tags), écran verrouillé (anneau pulsé, ligne de scan, Face ID demandé après le splash). `tsc`, lint et 159 tests passent, aussi sur l'état de chaque point pris seul.

## 21 — Audit UI/UX et accessibilité

Doc : `docs/21-audit.md`

Couvre l'exigence « Accessibilité de base » de la checklist.

- [ ] Checklist « Interface » du cahier des charges, écran par écran
- [ ] Checklist « Accessibilité » : VoiceOver et TalkBack sur toute l'app, rôles et états, actions sans geste
- [ ] Checklist « Thème et code » : conformité à la maquette en clair et en sombre, aucun hexadécimal hors `theme.ts`
- [ ] Plus grande taille de police système : aucun texte coupé. Relevé le 27 nov. sur l'iPhone 13, texte agrandi au maximum : total de l'accueil affiché « 9.. », badge « Demain » écrit lettre par lettre à la verticale, libellés des onglets qui se chevauchent, « Sombre » coupé dans le choix du thème, titre « Statistiques » coupé en deux (détail dans `docs/16b-retouches.md`)
- [ ] « Réduire les animations » activé dans le téléphone : chaque animation se réduit à un fondu
- [ ] Audit croisé : cinq remarques reçues, au moins trois corrigées
- [ ] Lister dans `docs/21-audit.md` ce qui a été testé avec VoiceOver et TalkBack (pour le README et la soutenance)
- [x] Audit du code écran par écran (rôles, libellés, états, ordre de lecture, actions sans geste, cibles, « Réduire les animations ») et corrections ; tableau de tous les points d'accessibilité dans `docs/21-audit.md`
- [x] Contrastes de `theme.ts` mesurés en clair et en sombre : tous les textes à 4,5:1 au moins, aucune couleur changée
- [x] Aucun hexadécimal hors `theme.ts` (recherche dans `src/`)
- [x] Texte agrandi : plafonds (`textScale`) et passage l'un sous l'autre au-delà de la plus grande taille standard (`useLargeText`) ; vu au simulateur iOS sur le haut de l'accueil, des statistiques, du profil et du formulaire, à la taille standard maximale et au maximum
- [x] Test de composant des rôles et états annoncés (`__tests__/accessibility-test.tsx`)

Terminé quand : toutes les cases des trois checklists du cahier des charges sont cochées.

Le 30 nov. : état des lieux (doc 21, partie 2), puis corrections. Texte agrandi : valeurs de `fontScale` lues dans le code de React Native 0.88 (1,353 à la plus grande taille standard d'iOS, 3,571 au maximum) ; mise en page de la maquette jusqu'à 1,353, éléments l'un sous l'autre au-delà ; gros chiffres plafonnés à 1,353. Au simulateur, à 3,571, « Mes abonnements » se coupait en « abonne / ments » et l'e-mail du profil en « exemp / le.com » : plafond de 2 pour tous les textes (le maximum d'Android) et de 1,75 pour les grands titres, e-mail réduit pour tenir. À 1,353, le texte indicatif de la recherche finissait par « … » : champ plafonné à 1,353. Lecteur d'écran : `tablist`, panneaux de glissement cachés, blocs lus d'une traite, « Part du budget » plus annoncée « estompée », puces d'action en boutons, écrans cachés de la présentation et fond des feuilles non lus, confirmation du détail dans une `Modal`, `aria-modal`, intertitres. « Réduire les animations » : rien à corriger. `tsc`, lint et 161 tests passent. Restent à faire au toucher : VoiceOver, TalkBack, texte agrandi sur le bas des écrans, la fiche, les feuilles, la présentation et Android, « Réduire les animations », comparaison à la maquette en clair et en sombre (doc 21, partie 10.3) ; audit croisé.

## 22 — Build installable et recette finale iPhone et Android

Doc : `docs/22-recette.md`

**Build installable** (exigence de la checklist)

- [x] Choisir entre APK local et EAS Build d'après la documentation : APK local (`npx expo run:android --variant release`), sans compte ni `eas.json` (comparaison dans la doc 22, partie 2)
- [x] Fabriquer l'APK : `app-release.apk`, 106 Mo, quatre architectures (1er déc.)
- [x] Installer l'APK sur un autre téléphone que le sien, noter le modèle testé : Xiaomi Note 18, l'app s'ouvre (1er déc.)
- [x] iOS : documentation vérifiée ; compte gratuit (Personal Team), profil de 7 jours, pas de distribution à d'autres iPhone ; démo sur l'iPhone 13 en build Release, réinstallé la veille
- [x] Les clés Supabase du build viennent de `.env`, jamais du dépôt ; l'APK ne contient que la clé publique

**Recette**

- [x] Builds iOS et Android installés et ouverts sur vrai téléphone : iPhone 13 (build Release) et Xiaomi Note 18 (APK), plus l'émulateur Android (build de développement), le 1er déc.
- [ ] Parcours complet : inscription, présentation, exemples, ajout (dont essai), filtre, recherche, tags, détail, modification, pause, suppression et « Annuler », statistiques, profil, thème, rappels, verrouillage, déconnexion
- [ ] Cas limites : abonnement du 31, prélèvement aujourd'hui, fin d'essai, tag supprimé, liste vide, favicon introuvable, hors connexion, deux comptes (RLS)
- [x] `npm test`, `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` sans erreur (`expo-doctor` après `npx expo install --fix`, 17 paquets alignés sur le SDK 58)
- [x] `seed-demo.sql` sans vraie adresse e-mail ; `.env` absent du dépôt
- [x] Test à deux comptes de l'étape 17 relancé contre le serveur : 7 vérifications conformes (1er déc.)
- [x] Liste de recette écrite (doc 22, partie 6), avec les tests ouverts des étapes 20 et 21
- [x] Calendrier du formulaire (ajout et modification), défauts vus sur l'iPhone 13 le 4 déc. : thème d'Orbit imposé aux éléments natifs, date sur plusieurs lignes, iOS déclaré en français (doc 22b) ; `tsc`, lint et 161 tests passent
- [ ] Revérifier ce calendrier sur l'iPhone 13 (après un nouveau build Release) et sur Android : clair et sombre, texte agrandi, français (doc 22b, partie 5)
- [x] Défauts vus sur l'iPhone 13 le 8 déc. (doc 22c) : clavier sur le bouton du formulaire (`keyboardVerticalOffset`), noms d'abonnement en double refusés (formulaire et exemples), bouton « Tester un rappel » dans le Profil (outil de démonstration, hors cahier des charges), coche qui rebondit sur « C'est parti », cloche de la présentation sur un ressort, cascade de l'accueil jouée après le splash et Face ID ; `tsc`, lint et 167 tests passent
- [ ] Vérifier ces corrections au toucher sur l'iPhone 13, après un nouveau build Release (doc 22c, partie 5)
- [ ] Relecture de toute la documentation `docs/`
- [ ] Compte de démo avec les exemples chargés ; projet Supabase actif la veille du rendu (un projet gratuit se met en pause après une période sans activité)
- [ ] Dépôt GitHub à jour, tous les commits faits

Terminé quand : le build est installé sur un autre téléphone et tous les parcours passent sur les deux plateformes.

Le 1er déc. : APK local choisi plutôt qu'EAS (pas de compte, pas de `eas.json`, `.env` lu sur le Mac alors qu'EAS ne reçoit pas les fichiers ignorés par git). `expo-doctor` échouait (17 paquets en retard dans le SDK 58) : `npx expo install --fix`, qui a aussi ajouté les plugins `expo-image` et `expo-status-bar` ; `tsc`, lint et 161 tests passent ensuite. Dossier `android/` régénéré (il avait encore le splash du modèle), APK de 106 Mo fabriqué en 10 min, quatre architectures, clé publique seule. iPhone : compte gratuit confirmé par le profil d'Orbit sur le Mac (créé le 25 nov., valable jusqu'au 2 déc. 21 h 14). Build Release sur l'iPhone 13 : échec d'abord (cache `DerivedData` périmé après la mise à jour des paquets, vidé) ; puis `run:ios` réutilisait l'ancien profil sans savoir en créer un neuf : renouvelé avec `xcodebuild -allowProvisioningUpdates`, valable jusqu'au 8 déc. 10 h 10 ; app installée ; développeur approuvé sur l'iPhone (Réglages > Général > VPN et gestion de l'appareil), Orbit s'ouvre. Test à deux comptes conforme. Au passage : le toast « Ton essai … est devenu payant » n'existe pas dans le code ; ta vraie adresse e-mail est dans `docs/05-donnees.md` (à traiter à l'étape 23). APK installé et ouvert sur un Xiaomi Note 18 ; build de développement refait sur l'émulateur (qui refusait de lancer l'app tant qu'il n'était pas déverrouillé après son démarrage). Reste : la recette de la doc 22, partie 6.

## 23 — Documents du rendu et soutenance

Doc : ce sont les livrables eux-mêmes.

- [x] `orbit/README.md` réécrit (il est encore celui du modèle Expo) : présentation, installation pas à pas (Node, `npm install`, `.env`, script SQL Supabase, lancement), architecture (dossiers, chemin d'une donnée, navigation), choix techniques et leurs raisons (Supabase, AsyncStorage, pas de TanStack Query, validation maison), lancer les tests
- [x] Checklist sécurité remplie (`docs/securite.md`), à partir de la notion « Sécurité de l'application mobile » du cours (modèle à demander au professeur s'il en a un) : clés, `.env`, RLS, test à deux comptes, stockage de la session, suppression du compte
- [x] Doc IA (`docs/ia.md`) : ce qui a guidé l'IA (`CLAUDE.md`, `orbit/AGENTS.md`, documentation officielle imposée, skills et MCP utilisés) et comment on a travaillé avec (étapes de la roadmap, vérifications `tsc` / lint / tests, relecture, commits faits par moi)
- [x] Vérifier que le dépôt ne contient aucune clé secrète ni vraie adresse e-mail
- [ ] Vidéo de secours de 2 minutes (parcours principal)
- [ ] Diapos de la revue technique, 5 au maximum : architecture, modèle de données, règles d'accès (RLS), choix techniques, tests
- [ ] Répétition de la soutenance : 5 min de démo sur un vrai téléphone, 3 min de revue technique, 2 min de questions

Terminé quand : tout est déposé avant le début de la séance 9.

Le 1er déc. : README réécrit en français (présentation, installation pas à pas jusqu'à l'APK, architecture et chemin d'une donnée, navigation, choix techniques, trois sortes de tests, accessibilité), en reprenant le guide et les docs d'étape. Checklist sécurité d'après la fiche 110 du cours, avec ses vérifications refaites : historique git (30 commits), commande `expo export` + `strings` du cours sur le bundle Android (seule occurrence de `sb_secret_` : le texte de `supabase-js`, pas une clé), `npm audit` (27 alertes, toutes dans les outils du Mac), aucun `console.` dans `src/`. Doc IA d'après l'historique des conversations de Claude Code (392 pages de doc lues, 37 sous-agents de lecture, skill `pdf` une fois, aucun MCP) et les erreurs des docs d'étape. Dépôt : aucune clé secrète ni `.env` dans tout l'historique ; deux adresses Gmail personnelles retirées de `docs/05-donnees.md` ; elles restent, avec une autre adresse du premier commit (`seed-demo.sql`, retirée dès le deuxième), dans les anciens commits d'un dépôt privé, sans réécriture de l'historique (`docs/securite.md`, partie 3.3). `tsc`, lint et 161 tests passent. Restent, hors de cette session : vidéo, diapos, répétition, et la recette au toucher (étapes 20 à 22), dont les résultats VoiceOver et TalkBack à reporter dans le tableau du README. Décidé ensuite : les notes d'explication (docs d'étape, guide, PDF) sont personnelles et sortent du dépôt (`.gitignore` à la racine) ; seuls `docs/securite.md` et `docs/ia.md` restent suivis, et leurs renvois, comme ceux du README, pointent vers les étapes de cette roadmap.
