# Orbit — Roadmap V1

Découpage de la V1 décrite dans `Orbit — Cahier des charges V1.md`, dans l'ordre de réalisation.

**Règles**

- Traiter les étapes dans l'ordre. Une étape dépend des précédentes.
- Cocher une case seulement quand elle est faite et vérifiée.
- Une étape est terminée quand : toutes ses cases sont cochées, `npx tsc --noEmit` et `npx expo lint` passent, sa doc est écrite dans `docs/`, et un commit a été suggéré.

---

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

## 09 — F4 Filtre par tag

Filtrer la liste de l'accueil.
Doc : `docs/09-filtre-tags.md`

- [ ] Rangée horizontale défilante : « Tous » puis les tags
- [ ] Toucher un tag filtre la liste, « Tous » retire le filtre
- [ ] Tag actif visuellement distinct
- [ ] Total mensuel inchangé quel que soit le filtre

Terminé quand : le filtre fonctionne et le total reste celui de tous les abonnements actifs.

## 10 — F7 Gestion des tags

Créer, renommer, recolorer, supprimer un tag.
Doc : `docs/10-gestion-tags.md`

- [ ] Modal « Gestion du tag » : nom et choix parmi les 8 couleurs
- [ ] Création depuis le formulaire d'abonnement
- [ ] Ouverture par appui long sur un tag de l'accueil : renommer, changer la couleur, supprimer
- [ ] Erreur si le nom existe déjà pour cet utilisateur
- [ ] Après suppression d'un tag, ses abonnements passent « sans tag »

Terminé quand : toutes les opérations sur les tags se répercutent sur l'accueil et le formulaire.

## 11 — F5 Détail d'un abonnement

Afficher un abonnement.
Doc : `docs/11-detail.md`

- [ ] Toucher une ligne de l'accueil ouvre le détail
- [ ] Icône, nom, tag, montant, fréquence, prochain prélèvement, coût annuel
- [ ] Boutons d'action : Modifier, Mettre en pause / Reprendre, Supprimer

Terminé quand : le détail affiche les bonnes valeurs calculées pour un mensuel et un annuel.

## 12 — F6 Modifier, pause, supprimer

Agir sur un abonnement.
Doc : `docs/12-actions.md`

- [ ] Modifier : formulaire de l'étape 08 prérempli, mêmes règles, bouton d'enregistrement
- [ ] Mettre en pause : exclu du total, placé en bas de la liste avec « En pause »
- [ ] Reprendre : retour dans le total et dans l'ordre normal, échéance recalculée depuis le calendrier d'origine
- [ ] Supprimer : modal « Supprimer cet abonnement ? » avec Annuler et Supprimer
- [ ] Suppression définitive puis retour à l'accueil

Terminé quand : chaque action se reflète immédiatement sur le détail et l'accueil.

## 13 — Recette V1

Valider la V1 de bout en bout.
Doc : `docs/13-recette.md`

- [ ] Parcours complet sur iOS et Android : inscription, ajout, filtre, détail, modification, pause, suppression, gestion des tags, déconnexion
- [ ] Cas limites : abonnement du 31, prélèvement aujourd'hui, tag supprimé, liste vide, favicon introuvable, site non renseigné
- [ ] Isolation des données entre deux comptes (RLS)
- [ ] Cibles tactiles de 44 px minimum, libellés d'accessibilité sur les boutons icônes
- [ ] `npx expo-doctor` sans erreur
- [ ] Relecture de toute la documentation `docs/`

Terminé quand : tous les parcours passent sur les deux plateformes.
