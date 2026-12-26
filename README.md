# Suivi du chiffre d'affaires des entrepreneurs

Mini-application web qui enregistre le chiffre d'affaires (CA) d'entrepreneurs au démarrage, à mi-parcours et en fin de parcours, puis calcule son évolution pour chacun et pour l'ensemble du groupe. Les montants sont en dinars tunisiens (TND).

| Dossier                  | Contenu                        |
| ------------------------ | ------------------------------ |
| `mini-application-web-b` | Backend : API REST Spring Boot |
| `mini-app-web`           | Frontend : application Angular |
| `dashboard-power-bi`     | Tableau de bord Power BI       |

## Lancer le projet

### Prérequis

- Java 17 ou plus récent
- Node.js 20 et npm
- PostgreSQL (testé avec la version 17), démarré sur le port 5432

Maven n'a pas besoin d'être installé : le projet contient le Maven Wrapper. Les commandes ci-dessous sont pour PowerShell.

### 1. Créer la base de données

Une seule fois :

```powershell
& "C:\Program Files\PostgreSQL\17\bin\createdb.exe" -h localhost -U postgres mini_app
```

La table est créée automatiquement au premier démarrage du backend.

### 2. Démarrer le backend

```powershell
cd mini-application-web-b
$env:DB_PASSWORD = "votre_mot_de_passe"
.\mvnw.cmd spring-boot:run
```

L'API est disponible sur http://localhost:8080/api/entrepreneurs.

| Variable      | Valeur par défaut                           |
| ------------- | ------------------------------------------- |
| `DB_PASSWORD` | aucune, obligatoire                         |
| `DB_USERNAME` | `postgres`                                  |
| `DB_URL`      | `jdbc:postgresql://localhost:5432/mini_app` |

### 3. Démarrer le frontend

Dans un second terminal :

```powershell
cd mini-app-web
npm install
npm start
```

L'application est disponible sur http://localhost:4200. Si ce port est occupé : `npm start -- --port 4201`.

### Données d'exemple

La base est vide au premier démarrage. Les données suivantes peuvent être saisies avec le formulaire, en laissant vides les montants manquants (–) :

| Entrepreneur | Départ | Mi-parcours |    Fin |
| ------------ | -----: | ----------: | -----: |
| E1           |  1 200 |       1 800 |  2 600 |
| E2           |    800 |         800 |      – |
| E3           |      0 |         500 |  1 500 |
| E4           |  3 000 |           – |  3 600 |
| E5           |    500 |         450 |    400 |
| E6           |  1 000 |       1 500 | 15 000 |

## Tableau de bord dans l'application

> Tableau de bord réalisé avec l'aide de l'IA (Claude Code).

Dans la section « Tableau de bord » de la barre latérale, il affiche la courbe de tous les entrepreneurs et le classement des gains en TND. Il se met à jour à chaque ajout, modification ou suppression. Un clic sur un nom masque ou affiche l'entrepreneur dans les deux graphiques ; les indicateurs du groupe ne changent pas.

Les graphiques sont écrits en SVG et en CSS, sans bibliothèque supplémentaire (`src/app/dashboard`).

## Tableau de bord Power BI

> Tableau de bord réalisé avec l'aide de l'IA (Claude Code).

Il lit les données de l'API et affiche, sur une seule page :

- l'évolution du groupe, les totaux, le nombre d'entrepreneurs en hausse et le meilleur gain ;
- une courbe unique avec tous les entrepreneurs, une couleur par personne et un symbole de tendance (▲ hausse, ▼ baisse, ■ stable, ○ montant manquant) ;
- le classement des gains en TND, en vert pour une hausse et en rouge pour une baisse ;
- un tableau détaillé et un filtre par entrepreneur.

Pour l'ouvrir (Windows uniquement) :

1. Installer [Power BI Desktop](https://www.microsoft.com/fr-fr/power-platform/products/power-bi/desktop) (gratuit).
2. Démarrer le backend.
3. Ouvrir `dashboard-power-bi/SuiviCA.pbip`, puis cliquer sur **Actualiser**. Si Power BI demande un mode d'accès, choisir **Anonyme**.

Le fichier ne contient aucune donnée tant qu'il n'a pas été actualisé. L'adresse de l'API se change dans le paramètre `UrlApi` (**Transformer les données** > **Modifier les paramètres**).

## API

| Méthode | URL                            | Action                                  |
| ------- | ------------------------------ | --------------------------------------- |
| GET     | `/api/entrepreneurs`           | Lister les entrepreneurs                |
| GET     | `/api/entrepreneurs/{id}`      | Afficher un entrepreneur                |
| POST    | `/api/entrepreneurs`           | Créer un entrepreneur                   |
| PUT     | `/api/entrepreneurs/{id}`      | Remplacer les données d'un entrepreneur |
| DELETE  | `/api/entrepreneurs/{id}`      | Supprimer un entrepreneur               |
| GET     | `/api/entrepreneurs/evolution` | Évolution du groupe                     |

Un identifiant inconnu renvoie une erreur 404.

## Règles de calcul

Évolution = `(CA de fin − CA de départ) / CA de départ × 100`, arrondie à deux décimales.

- **Groupe** : l'évolution est calculée sur les totaux, et non sur la moyenne des pourcentages, pour qu'un petit CA de départ ne pèse pas autant qu'un grand.
- **Montant de départ ou de fin manquant** : l'évolution n'est pas calculée (« — ») et l'entrepreneur est exclu du calcul du groupe. Un montant manquant n'est pas considéré comme 0.
- **Départ à 0** : le pourcentage n'existe pas (division par zéro). L'interface affiche le gain en TND, et les montants comptent dans les totaux du groupe.

Avec les données d'exemple, le CA du groupe passe de 5 700 à 23 100 TND, soit +305,26 %, pour 5 entrepreneurs sur 6 (E2 est exclu).

## Choix techniques

- **Spring Boot 4, Spring Data JPA** : code séparé en contrôleur, service et repository. Le calcul est isolé dans `EvolutionCalculator`, utilisé pour les entrepreneurs et pour le groupe.
- **Évolution calculée à la lecture** : elle n'est pas stockée en base et reste donc toujours cohérente avec les montants.
- **PostgreSQL** : les données sont conservées après un redémarrage.
- **Mot de passe dans une variable d'environnement** : il n'est pas écrit dans le code.
- **Angular 19** : composants autonomes, signals et formulaires réactifs. Les appels HTTP sont regroupés dans `EntrepreneurService`.
- **Proxy Angular** : en développement, `/api` est redirigé vers le port 8080, ce qui évite de configurer CORS.

## Limites

- **Pas d'authentification** : toute personne ayant accès à l'API peut modifier les données.
- **Validation côté frontend uniquement** : l'API accepte un nom vide ou un montant négatif si on l'appelle directement.
- **Montants entiers** : les millimes ne sont pas gérés.
- **Valeurs atypiques non signalées** : E6 passe de 1 500 à 15 000, ce qui peut être une erreur de saisie. Sans E6, l'évolution du groupe serait de +72,34 %.
- **Pas de tests automatisés**.
- **Pas de pagination** dans la liste, qui peut seulement être filtrée par nom.
- **Couleurs du tableau de bord Angular** : 6 couleurs distinctes ; à partir du 7e entrepreneur, les courbes sont grises et s'identifient avec les filtres et l'infobulle.
- **Tableau de bord Power BI non automatique** : il faut l'actualiser à la main, avec le backend démarré. Le montant de E6 écrase les autres courbes ; le filtre permet de l'exclure.
- **Schéma géré par Hibernate** (`ddl-auto=update`) : pratique en développement, à remplacer par des migrations (Flyway ou Liquibase) en production.
- **Proxy réservé au développement** : en production, il faut servir le frontend et l'API sous le même domaine ou configurer CORS.

## Utilisation de l'IA

Ce projet a été développé avec l'aide de Claude Code (Anthropic).

- **Travail personnel** : création des deux projets presque tout le backend et de leur structure, modèle de données initial, choix de PostgreSQL, définition des fonctionnalités et des données, retours sur l'affichage (par exemple le cas du départ à 0).
- **généré avec l'IA** : calcul de l'évolution, .
- **généré avec l'IA** :verification quelques err dans la consommation de l'API (service, proxy), **généré avec l'IA** : logique du composant, `entrepreneur.component.html` et `entrepreneur.component.scss`.
- **README** : générés avec l'IA.
- **Tableau de bord Angular** : généré avec l'IA (`src/app/dashboard`).
- **Tableau de bord Power BI** : généré avec l'IA (modèle de données, mesures et mise en page).
